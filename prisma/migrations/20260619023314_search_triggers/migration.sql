-- Full-text + trigram product search: extension, trigger functions, and
-- triggers that keep Product."searchVector" in sync. The GIN indexes
-- (products_search_idx, products_trgm_idx, brands_trgm_idx) were already
-- captured by the 0_init baseline since it introspected the live database.
--
-- NOTE for future migrations: Prisma's schema-diffing has no concept of
-- functions/triggers/extensions (this migration is invisible to it), and its
-- index-vs-schema diffing can't see the intent behind the trgm/GIN indexes
-- either. Always run `prisma migrate dev --create-only` and review the
-- generated SQL before applying, so an auto-generated migration never
-- silently DROPs these triggers or indexes because schema.prisma doesn't
-- declare them.

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Recomputes Product."searchVector" inline from the row being written plus
-- its joined Brand/Category name and aggregated ProductSpec values. Runs
-- BEFORE INSERT/UPDATE on Product itself so it can set NEW directly with no
-- recursive UPDATE (and therefore no risk of re-firing itself).
CREATE OR REPLACE FUNCTION product_search_vector_trigger() RETURNS trigger AS $$
DECLARE
  v_brand_name text;
  v_category_name text;
  v_spec_values text;
BEGIN
  SELECT b.name INTO v_brand_name FROM "Brand" b WHERE b.id = NEW."brandId";
  SELECT c.name INTO v_category_name FROM "Category" c WHERE c.id = NEW."categoryId";
  SELECT string_agg(ps.value, ' ') INTO v_spec_values FROM "ProductSpec" ps WHERE ps."productId" = NEW.id;

  NEW."searchVector" :=
    setweight(to_tsvector('english', coalesce(NEW.name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(v_brand_name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(NEW.sku, '') || ' ' || coalesce(v_spec_values, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(NEW.description, '') || ' ' || coalesce(v_category_name, '')), 'C') ||
    setweight(to_tsvector('english', coalesce(array_to_string(NEW.highlights, ' '), '')), 'D');

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_product_search_vector ON "Product";
CREATE TRIGGER trg_product_search_vector
BEFORE INSERT OR UPDATE ON "Product"
FOR EACH ROW EXECUTE FUNCTION product_search_vector_trigger();

-- Brand/Category names and ProductSpec values feed into the vector but live
-- on other tables, so changing them has to "touch" the affected Product rows
-- (a no-op SET that still fires the BEFORE trigger above) to recompute it.

CREATE OR REPLACE FUNCTION touch_products_for_brand() RETURNS trigger AS $$
BEGIN
  UPDATE "Product" SET id = id WHERE "brandId" = NEW.id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_brand_name_change ON "Brand";
CREATE TRIGGER trg_brand_name_change
AFTER UPDATE ON "Brand"
FOR EACH ROW
WHEN (OLD.name IS DISTINCT FROM NEW.name)
EXECUTE FUNCTION touch_products_for_brand();

CREATE OR REPLACE FUNCTION touch_products_for_category() RETURNS trigger AS $$
BEGIN
  UPDATE "Product" SET id = id WHERE "categoryId" = NEW.id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_category_name_change ON "Category";
CREATE TRIGGER trg_category_name_change
AFTER UPDATE ON "Category"
FOR EACH ROW
WHEN (OLD.name IS DISTINCT FROM NEW.name)
EXECUTE FUNCTION touch_products_for_category();

CREATE OR REPLACE FUNCTION touch_product_for_spec() RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    UPDATE "Product" SET id = id WHERE id = OLD."productId";
  ELSE
    UPDATE "Product" SET id = id WHERE id = NEW."productId";
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_product_spec_change ON "ProductSpec";
CREATE TRIGGER trg_product_spec_change
AFTER INSERT OR UPDATE OR DELETE ON "ProductSpec"
FOR EACH ROW EXECUTE FUNCTION touch_product_for_spec();
