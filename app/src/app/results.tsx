import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { FilterPill } from '@/components/filter-pill';
import { RecipeCard } from '@/components/recipe-card';
import { RecipeCardSkeleton } from '@/components/skeleton';
import { Text } from '@/components/text';
import { useIngredients, useSuggestions } from '@/hooks/use-recipes';
import { toBn } from '@/lib/format';
import { useFridge } from '@/store/fridge';

type Filter = 'all' | 'ready' | 'almost';

export default function ResultsScreen() {
  const router = useRouter();
  const selected = useFridge((s) => s.selected);
  const { data: ingredients } = useIngredients();
  const { data, isPending, isError, error, refetch } = useSuggestions(selected);
  const [filter, setFilter] = useState<Filter>('all');

  const selectedLabel = selected
    .map((id) => ingredients?.find((i) => i.id === id))
    .filter((i): i is NonNullable<typeof i> => Boolean(i))
    .map((i) => `${i.emoji} ${i.nameBn}`)
    .join('  ');

  const counts = useMemo(() => {
    const all = data?.suggestions ?? [];
    const ready = all.filter((r) => r.missing.length === 0).length;
    return { all: all.length, ready, almost: all.length - ready };
  }, [data]);

  const visible = useMemo(() => {
    const all = data?.suggestions ?? [];
    if (filter === 'ready') return all.filter((r) => r.missing.length === 0);
    if (filter === 'almost') return all.filter((r) => r.missing.length > 0);
    return all;
  }, [data, filter]);

  if (isPending) {
    return (
      <View style={styles.screen}>
        <View style={styles.content}>
          <Text tone="muted">রেসিপি খোঁজা হচ্ছে…</Text>
          {[0, 1, 2, 3].map((i) => (
            <RecipeCardSkeleton key={i} />
          ))}
        </View>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.screen}>
        <EmptyState
          emoji="📡"
          title="সাজেশন আনা যায়নি"
          message={error.message}
          actionLabel="আবার চেষ্টা করুন"
          onAction={() => refetch()}
        />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={visible}
        keyExtractor={(r) => r.id}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text size="small" tone="muted">
              {selectedLabel}
            </Text>
            {counts.all > 0 ? (
              <>
                <Text size="title" weight="bold">
                  {toBn(counts.all)}টি রেসিপি পাওয়া গেছে
                </Text>
                {data.aiUsed ? (
                  <Text size="small" tone="primary">
                    ✨ AI দিয়ে সাজানো
                  </Text>
                ) : null}
                <View style={styles.filters}>
                  <FilterPill
                    label={`সব (${toBn(counts.all)})`}
                    selected={filter === 'all'}
                    onPress={() => setFilter('all')}
                  />
                  <FilterPill
                    label={`এখনই বানানো যাবে (${toBn(counts.ready)})`}
                    selected={filter === 'ready'}
                    onPress={() => setFilter('ready')}
                  />
                  <FilterPill
                    label={`আরও কিছু লাগবে (${toBn(counts.almost)})`}
                    selected={filter === 'almost'}
                    onPress={() => setFilter('almost')}
                  />
                </View>
              </>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          counts.all === 0 ? (
            <EmptyState
              emoji="🍽️"
              title="মানানসই রেসিপি পাইনি"
              message="আরও দু-একটা আইটেম যোগ করে আবার দেখুন।"
              actionLabel="আইটেম বদলান"
              onAction={() => router.back()}
            />
          ) : (
            <View style={styles.filterEmpty}>
              <Text tone="muted">এই ফিল্টারে কোনো রেসিপি নেই।</Text>
              <Button title="সব দেখুন" variant="ghost" onPress={() => setFilter('all')} />
            </View>
          )
        }
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: item.id } })}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingTop: theme.spacing.lg,
    paddingBottom: rt.insets.bottom + theme.spacing.xl,
    paddingHorizontal: {
      xs: theme.spacing.lg,
      md: theme.spacing.xxl,
    },
    gap: theme.spacing.md,
  },
  header: { gap: theme.spacing.sm, paddingBottom: theme.spacing.sm },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm, marginTop: theme.spacing.xs },
  filterEmpty: { alignItems: 'center', gap: theme.spacing.sm, paddingVertical: theme.spacing.xl },
}));
