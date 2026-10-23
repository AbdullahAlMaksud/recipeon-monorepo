import type { Collection, Document } from 'mongodb';
import { getDb } from '../../../db';
import type { SyncChange, SyncEntityType, SyncOperation } from '../types';

let inMemorySeq = 0;
const inMemoryChanges: SyncChange[] = [];

export class SyncRepository {
  private getChangesCollection(): Collection<Document> | null {
    const db = getDb();
    return db ? db.collection('sync_changes') : null;
  }

  private getSequenceCollection(): Collection<Document> | null {
    const db = getDb();
    return db ? db.collection('sync_sequence') : null;
  }

  /**
   * Atomically generate the next strictly increasing sequence number
   */
  async getNextSeq(): Promise<number> {
    const seqCol = this.getSequenceCollection();
    if (seqCol) {
      try {
        const res = await seqCol.findOneAndUpdate(
          { _id: 'change_seq' as any },
          { $inc: { value: 1 } },
          { upsert: true, returnDocument: 'after' },
        );
        if (res && typeof (res as any).value === 'number') {
          return (res as any).value;
        }
      } catch (err) {
        console.warn('[SyncRepository] Failed to get sequence from MongoDB, using fallback:', (err as Error).message);
      }
    }

    inMemorySeq += 1;
    return inMemorySeq;
  }

  /**
   * Get current highest sequence number (snapshot position)
   */
  async getLatestSeq(): Promise<number> {
    const seqCol = this.getSequenceCollection();
    if (seqCol) {
      try {
        const doc = await seqCol.findOne({ _id: 'change_seq' as any });
        if (doc && typeof (doc as any).value === 'number') {
          return (doc as any).value;
        }
      } catch {}
    }
    return inMemorySeq;
  }

  /**
   * Record a mutation for synchronization
   */
  async recordChange<T = any>(
    entityType: SyncEntityType,
    entityId: string,
    operation: SyncOperation,
    data?: T,
  ): Promise<SyncChange<T>> {
    const seq = await this.getNextSeq();
    const timestamp = new Date().toISOString();

    const change: SyncChange<T> = {
      seq,
      entityType,
      entityId,
      operation,
      data,
      timestamp,
    };

    const changesCol = this.getChangesCollection();
    if (changesCol) {
      try {
        await changesCol.insertOne({
          seq,
          entityType,
          entityId,
          operation,
          data,
          timestamp: new Date(timestamp),
        });
      } catch (err) {
        console.warn('[SyncRepository] MongoDB insert change failed, keeping in memory:', (err as Error).message);
      }
    }

    inMemoryChanges.push(change);
    return change;
  }

  /**
   * Retrieve changes strictly greater than fromSeq
   */
  async getChangesSince(fromSeq: number, limit: number): Promise<SyncChange[]> {
    const changesCol = this.getChangesCollection();
    if (changesCol) {
      try {
        const docs = await changesCol
          .find({ seq: { $gt: fromSeq } })
          .sort({ seq: 1 })
          .limit(limit)
          .toArray();

        if (docs.length > 0) {
          return docs.map((doc: any) => ({
            seq: doc.seq,
            entityType: doc.entityType,
            entityId: doc.entityId,
            operation: doc.operation,
            data: doc.data,
            timestamp: doc.timestamp instanceof Date ? doc.timestamp.toISOString() : String(doc.timestamp),
          }));
        }
      } catch (err) {
        console.warn('[SyncRepository] MongoDB getChangesSince failed, using memory fallback:', (err as Error).message);
      }
    }

    return inMemoryChanges
      .filter((c) => c.seq > fromSeq)
      .sort((a, b) => a.seq - b.seq)
      .slice(0, limit);
  }

  /**
   * Count changes strictly greater than fromSeq
   */
  async countChangesSince(fromSeq: number): Promise<number> {
    const changesCol = this.getChangesCollection();
    if (changesCol) {
      try {
        return await changesCol.countDocuments({ seq: { $gt: fromSeq } });
      } catch {}
    }

    return inMemoryChanges.filter((c) => c.seq > fromSeq).length;
  }

  /**
   * Get lowest sequence number currently available in the change log
   */
  async getMinSeq(): Promise<number> {
    const changesCol = this.getChangesCollection();
    if (changesCol) {
      try {
        const oldestDoc = await changesCol.find({}).sort({ seq: 1 }).limit(1).toArray();
        if (oldestDoc.length > 0 && typeof (oldestDoc[0] as any).seq === 'number') {
          return (oldestDoc[0] as any).seq;
        }
      } catch {}
    }

    if (inMemoryChanges.length > 0) {
      return inMemoryChanges[0]!.seq;
    }
    return 1;
  }

  /**
   * Purge changes older than a specific sequence (for retention/expiration testing)
   */
  async purgeChangesBefore(seq: number): Promise<void> {
    const changesCol = this.getChangesCollection();
    if (changesCol) {
      try {
        await changesCol.deleteMany({ seq: { $lt: seq } });
      } catch {}
    }

    const remaining = inMemoryChanges.filter((c) => c.seq >= seq);
    inMemoryChanges.length = 0;
    inMemoryChanges.push(...remaining);
  }

  /**
   * For testing or reset
   */
  clearInMemory() {
    inMemorySeq = 0;
    inMemoryChanges.length = 0;
  }
}

export const syncRepository = new SyncRepository();

