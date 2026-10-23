import { getDatabase } from '../connection';
import type { LocalIngredient } from '../models';
import type { IDatabase } from '../types';

export interface IngredientQueryOptions {
  search?: string;
  category?: string;
  staple?: 'true' | 'false' | 'all';
  sortBy?: 'category' | 'name' | 'nameBn' | 'nameEn';
  order?: 'asc' | 'desc';
}

export class IngredientsRepository {
  private async getDb(db?: IDatabase): Promise<IDatabase> {
    return db || (await getDatabase());
  }

  private mapRow(row: any): LocalIngredient {
    return {
      id: row.id,
      slug: row.slug,
      nameBn: row.name_bn,
      nameEn: row.name_en,
      category: row.category,
      image: row.image || undefined,
      emoji: row.emoji || undefined,
      staple: row.staple === 1,
      createdAt: row.created_at || undefined,
      updatedAt: row.updated_at || undefined,
      deletedAt: row.deleted_at || null,
    };
  }

  async upsertIngredient(item: LocalIngredient, dbParam?: IDatabase): Promise<void> {
    const db = await this.getDb(dbParam);
    await db.runAsync(
      `INSERT INTO ingredients (id, slug, name_bn, name_en, category, image, emoji, staple, created_at, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         slug = excluded.slug,
         name_bn = excluded.name_bn,
         name_en = excluded.name_en,
         category = excluded.category,
         image = COALESCE(excluded.image, ingredients.image),
         emoji = COALESCE(excluded.emoji, ingredients.emoji),
         staple = excluded.staple,
         updated_at = excluded.updated_at,
         deleted_at = excluded.deleted_at;`,
      [
        item.id,
        item.slug,
        item.nameBn,
        item.nameEn,
        item.category,
        item.image || null,
        item.emoji || null,
        item.staple ? 1 : 0,
        item.createdAt || new Date().toISOString(),
        item.updatedAt || new Date().toISOString(),
        item.deletedAt || null,
      ],
    );
  }

  async batchUpsertIngredients(items: LocalIngredient[], dbParam?: IDatabase): Promise<void> {
    if (items.length === 0) return;
    const db = await this.getDb(dbParam);

    await db.withTransactionAsync(async () => {
      const CHUNK_SIZE = 50;
      for (let i = 0; i < items.length; i += CHUNK_SIZE) {
        const chunk = items.slice(i, i + CHUNK_SIZE);
        const placeholders = chunk.map(() => '(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').join(', ');
        const params: any[] = [];
        for (const item of chunk) {
          params.push(
            item.id,
            item.slug,
            item.nameBn,
            item.nameEn,
            item.category,
            item.image || null,
            item.emoji || null,
            item.staple ? 1 : 0,
            item.createdAt || new Date().toISOString(),
            item.updatedAt || new Date().toISOString(),
            item.deletedAt || null,
          );
        }

        await db.runAsync(
          `INSERT INTO ingredients (id, slug, name_bn, name_en, category, image, emoji, staple, created_at, updated_at, deleted_at)
           VALUES ${placeholders}
           ON CONFLICT(id) DO UPDATE SET
             slug = excluded.slug,
             name_bn = excluded.name_bn,
             name_en = excluded.name_en,
             category = excluded.category,
             image = COALESCE(excluded.image, ingredients.image),
             emoji = COALESCE(excluded.emoji, ingredients.emoji),
             staple = excluded.staple,
             updated_at = excluded.updated_at,
             deleted_at = excluded.deleted_at;`,
          params,
        );
      }
    });
  }

  async getIngredientById(idOrSlug: string, dbParam?: IDatabase): Promise<LocalIngredient | null> {
    const db = await this.getDb(dbParam);
    const row = await db.getFirstAsync(
      `SELECT * FROM ingredients
       WHERE (id = ? OR slug = ?) AND deleted_at IS NULL
       LIMIT 1;`,
      [idOrSlug, idOrSlug],
    );
    return row ? this.mapRow(row) : null;
  }

  async listIngredients(options?: IngredientQueryOptions, dbParam?: IDatabase): Promise<LocalIngredient[]> {
    const db = await this.getDb(dbParam);
    const conditions: string[] = ['deleted_at IS NULL'];
    const params: any[] = [];

    if (options?.category && options.category !== 'all') {
      conditions.push('category = ?');
      params.push(options.category);
    }

    if (options?.staple && options.staple !== 'all') {
      conditions.push('staple = ?');
      params.push(options.staple === 'true' ? 1 : 0);
    }

    if (options?.search && options.search.trim()) {
      const term = `%${options.search.trim().toLowerCase()}%`;
      conditions.push('(LOWER(name_en) LIKE ? OR name_bn LIKE ? OR slug LIKE ?)');
      params.push(term, term, term);
    }

    let sortCol = 'category';
    if (options?.sortBy === 'name' || options?.sortBy === 'nameEn') {
      sortCol = 'name_en';
    } else if (options?.sortBy === 'nameBn') {
      sortCol = 'name_bn';
    }

    const sortOrder = options?.order === 'desc' ? 'DESC' : 'ASC';
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const sql = `SELECT * FROM ingredients ${whereClause} ORDER BY ${sortCol} ${sortOrder};`;
    const rows = await db.getAllAsync(sql, params);
    return rows.map((r) => this.mapRow(r));
  }

  async getCategories(dbParam?: IDatabase): Promise<{ id: string; name: string; count: number }[]> {
    const db = await this.getDb(dbParam);
    const rows = await db.getAllAsync<{ category: string; count: number }>(
      `SELECT category, COUNT(*) as count
       FROM ingredients
       WHERE deleted_at IS NULL
       GROUP BY category
       ORDER BY category ASC;`,
    );
    return rows.map((r) => ({ id: r.category, name: r.category, count: r.count }));
  }

  async deleteIngredient(idOrSlug: string, dbParam?: IDatabase): Promise<void> {
    const db = await this.getDb(dbParam);
    await db.runAsync(
      `UPDATE ingredients
       SET deleted_at = ?
       WHERE id = ? OR slug = ?;`,
      [new Date().toISOString(), idOrSlug, idOrSlug],
    );
  }

  async countIngredients(dbParam?: IDatabase): Promise<number> {
    const db = await this.getDb(dbParam);
    const row = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM ingredients WHERE deleted_at IS NULL;`,
    );
    return row?.count || 0;
  }

  async clearIngredients(dbParam?: IDatabase): Promise<void> {
    const db = await this.getDb(dbParam);
    await db.runAsync(`DELETE FROM ingredients;`);
  }
}

export const ingredientsRepository = new IngredientsRepository();
