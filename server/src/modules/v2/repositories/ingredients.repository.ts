import { ObjectId, type Collection, type Document } from 'mongodb';
import { getDb, getIngredientsCollection } from '../../../db';
import { INGREDIENTS } from '../../../catalog';
import type { IngredientListQuery } from '../validators/ingredients.validator';
import type { BundleIngredient, V2Category, V2Ingredient } from '../types';
import { deriveImageKey, resolveImageUrl } from '../utils/image';

export class IngredientsRepository {
  private getCollection(): Collection<Document> | null {
    return getIngredientsCollection();
  }

  mapDocToV2Ingredient(doc: any): V2Ingredient {
    const id = doc.slug || doc.id || String(doc._id || '');
    const slug = doc.slug || doc.id || id;
    const isStaple = doc.staple !== undefined ? Boolean(doc.staple) : doc.category === 'staple';

    const rawImg = doc.image || '';
    const imageKey = deriveImageKey(rawImg, slug, doc.category) || rawImg;
    const resolvedUrl = resolveImageUrl(imageKey);

    return {
      _id: doc._id ? String(doc._id) : undefined,
      id,
      slug,
      nameBn: doc.nameBn,
      nameEn: doc.nameEn || '',
      category: doc.category || 'other',
      image: imageKey,
      imageUrl: resolvedUrl,
      emoji: doc.emoji || '',
      staple: isStaple,
      createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : doc.createdAt,
      updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : doc.updatedAt,
    };
  }

  mapDocToBundleIngredient(doc: any): BundleIngredient {
    const id = doc.slug || doc.id || String(doc._id || '');
    const slug = doc.slug || doc.id || id;
    const isStaple = doc.staple !== undefined ? Boolean(doc.staple) : doc.category === 'staple';

    const rawImg = doc.image || '';
    const imageKey = deriveImageKey(rawImg, slug, doc.category) || (rawImg && !rawImg.includes('/OWNER/') ? rawImg : null);

    const nowIso = new Date().toISOString();
    const updatedAt = doc.updatedAt
      ? doc.updatedAt instanceof Date
        ? doc.updatedAt.toISOString()
        : String(doc.updatedAt)
      : doc.createdAt
        ? doc.createdAt instanceof Date
          ? doc.createdAt.toISOString()
          : String(doc.createdAt)
        : nowIso;

    return {
      id,
      slug,
      nameBn: doc.nameBn,
      nameEn: doc.nameEn || '',
      category: doc.category || 'other',
      image: imageKey,
      staple: isStaple,
      updatedAt,
      deletedAt: doc.deletedAt
        ? doc.deletedAt instanceof Date
          ? doc.deletedAt.toISOString()
          : String(doc.deletedAt)
        : null,
    };
  }

  async findById(id: string): Promise<V2Ingredient | null> {
    const col = this.getCollection();
    if (col) {
      try {
        const conditions: any[] = [{ slug: id }, { id: id }, { _id: id }];
        if (ObjectId.isValid(id)) {
          conditions.push({ _id: new ObjectId(id) });
        }
        const doc = await col.findOne({ $or: conditions });
        if (doc) return this.mapDocToV2Ingredient(doc);
      } catch (err) {
        console.warn('[IngredientsRepository] findById error:', (err as Error).message);
      }
    }

    const fallback = INGREDIENTS.find((i) => i.slug === id || i.id === id || i._id === id);
    return fallback ? this.mapDocToV2Ingredient(fallback) : null;
  }

  async list(query: IngredientListQuery): Promise<{ items: V2Ingredient[]; total: number }> {
    const col = this.getCollection();
    const search = query.search || query.q || '';
    const paginate = query.paginate;

    if (col) {
      try {
        const filter: Record<string, any> = {};

        if (search) {
          const regex = new RegExp(search, 'i');
          filter.$or = [
            { nameBn: { $regex: regex } },
            { nameEn: { $regex: regex } },
            { slug: { $regex: regex } },
          ];
        }

        if (query.category && query.category !== 'all') {
          filter.category = query.category;
        }

        if (query.staple === 'false') {
          filter.$or = [
            { staple: false },
            { staple: { $ne: true }, category: { $ne: 'staple' } },
          ];
        } else if (query.staple === 'true') {
          filter.$or = [
            { staple: true },
            { staple: { $ne: false }, category: 'staple' },
          ];
        }

        const sortOptions: Record<string, 1 | -1> = {};
        const sortOrder = query.sortOrder === 'desc' ? -1 : 1;

        if (query.sortBy === 'nameEn') {
          sortOptions.nameEn = sortOrder;
        } else if (query.sortBy === 'nameBn') {
          sortOptions.nameBn = sortOrder;
        } else {
          sortOptions.category = sortOrder;
          sortOptions.nameBn = 1;
        }

        const limit = paginate ? query.limit : 1000;
        const skip = paginate ? (query.page - 1) * limit : 0;

        const [docs, total] = await Promise.all([
          col.find(filter).sort(sortOptions).skip(skip).limit(limit).toArray(),
          col.countDocuments(filter),
        ]);

        return {
          items: docs.map((doc) => this.mapDocToV2Ingredient(doc)),
          total,
        };
      } catch (err) {
        console.warn('[IngredientsRepository] MongoDB list query error, using fallback:', (err as Error).message);
      }
    }

    // In-memory fallback
    let list = INGREDIENTS.map((i) => this.mapDocToV2Ingredient(i));

    if (search) {
      const s = search.toLowerCase();
      list = list.filter(
        (i) =>
          i.nameBn.includes(s) ||
          i.nameEn.toLowerCase().includes(s) ||
          i.slug.toLowerCase().includes(s),
      );
    }

    if (query.category && query.category !== 'all') {
      list = list.filter((i) => i.category === query.category);
    }

    if (query.staple === 'false') {
      list = list.filter((i) => !i.staple);
    } else if (query.staple === 'true') {
      list = list.filter((i) => i.staple);
    }

    const sortOrder = query.sortOrder === 'desc' ? -1 : 1;
    list.sort((a, b) => {
      if (query.sortBy === 'nameEn') {
        return a.nameEn.localeCompare(b.nameEn) * sortOrder;
      }
      if (query.sortBy === 'nameBn') {
        return a.nameBn.localeCompare(b.nameBn) * sortOrder;
      }
      const cmp = a.category.localeCompare(b.category);
      return sortOrder === 1 ? cmp || a.nameBn.localeCompare(b.nameBn) : -cmp;
    });

    const total = list.length;
    const limit = paginate ? query.limit : total;
    const skip = paginate ? (query.page - 1) * limit : 0;
    const items = list.slice(skip, skip + limit);

    return { items, total };
  }

  async getAllForSync(): Promise<V2Ingredient[]> {
    const col = this.getCollection();
    if (col) {
      try {
        const docs = await col.find({}).sort({ category: 1, nameBn: 1 }).toArray();
        if (docs.length > 0) {
          return docs.map((doc) => this.mapDocToV2Ingredient(doc));
        }
      } catch (err) {
        console.warn('[IngredientsRepository] getAllForSync error:', (err as Error).message);
      }
    }

    return INGREDIENTS.map((i) => this.mapDocToV2Ingredient(i));
  }

  async getCategories(): Promise<V2Category[]> {
    const all = await this.getAllForSync();
    const map = new Map<string, number>();

    for (const item of all) {
      const cat = item.category || 'other';
      map.set(cat, (map.get(cat) || 0) + 1);
    }

    return Array.from(map.entries()).map(([id, count]) => ({
      id,
      name: id,
      count,
    }));
  }
  async getBundleIngredients(updatedSince?: Date): Promise<BundleIngredient[]> {
    const col = this.getCollection();
    if (col) {
      try {
        const filter: Record<string, any> = {};
        if (updatedSince) {
          filter.$or = [
            { updatedAt: { $gte: updatedSince } },
            { createdAt: { $gte: updatedSince } },
          ];
        }
        const docs = await col.find(filter).sort({ category: 1, nameBn: 1 }).toArray();
        if (docs.length > 0 || updatedSince) {
          return docs.map((doc) => this.mapDocToBundleIngredient(doc));
        }
      } catch (err) {
        console.warn('[IngredientsRepository] getBundleIngredients error:', (err as Error).message);
      }
    }

    let list = INGREDIENTS.map((i) => this.mapDocToBundleIngredient(i));
    if (updatedSince) {
      list = list.filter((i) => new Date(i.updatedAt).getTime() >= updatedSince.getTime());
    }
    return list;
  }

  async getDeletedIngredientIds(updatedSince?: Date): Promise<string[]> {
    if (!updatedSince) return [];
    const db = getDb();
    const ids = new Set<string>();

    if (db) {
      try {
        const changesCol = db.collection('sync_changes');
        const docs = await changesCol
          .find({
            entityType: 'ingredient',
            operation: 'delete',
            timestamp: { $gte: updatedSince },
          })
          .toArray();
        for (const d of docs) {
          if (d.entityId) ids.add(String(d.entityId));
        }
      } catch {}

      try {
        const col = this.getCollection();
        if (col) {
          const tombstones = await col
            .find({ deletedAt: { $gte: updatedSince } })
            .project({ slug: 1, id: 1 })
            .toArray();
          for (const d of tombstones) {
            ids.add(d.slug || d.id || String(d._id));
          }
        }
      } catch {}
    }

    return Array.from(ids).slice(0, 500);
  }

  async deleteById(id: string): Promise<boolean> {
    const col = this.getCollection();
    if (col) {
      try {
        const conditions: any[] = [{ slug: id }, { id: id }, { _id: id }];
        if (ObjectId.isValid(id)) {
          conditions.push({ _id: new ObjectId(id) });
        }
        const res = await col.deleteOne({ $or: conditions });
        return (res.deletedCount || 0) > 0;
      } catch (err) {
        console.warn('[IngredientsRepository] deleteById error:', (err as Error).message);
      }
    }

    const idx = INGREDIENTS.findIndex((i) => i.slug === id || i.id === id || i._id === id);
    if (idx !== -1) {
      INGREDIENTS.splice(idx, 1);
      return true;
    }
    return false;
  }
}

export const ingredientsRepository = new IngredientsRepository();
