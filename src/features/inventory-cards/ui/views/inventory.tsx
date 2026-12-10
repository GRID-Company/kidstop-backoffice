'use client';

import { useCallback, useState } from 'react';
import { useMutation } from '@apollo/client/react';
import toast from 'react-hot-toast';
import { Button, Tab, Tabs, Tooltip } from '@heroui/react';
import { Icon } from '@iconify/react';
import { Key } from 'react';

import { EntitiesPage } from '@/shared/blocks/entities-page';
import BulkCardSearch from '@/shared/blocks/bulk-card-search';
import { BulkSearchFormDataInventory } from '@/shared/blocks/bulk-card-search/schemas';
import { BulkCardResult } from '@/shared/blocks/bulk-card-search/types';
import {
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  Select,
  SelectItem,
} from '@heroui/react';
import KidstopDrawer from '@/shared/base/heorui-overrides/drawer';
import { formatDateTime } from '@/lib/utils/format-date';
import { IInventoryItem } from '../../domain/types';
import { IPokemonCard, IMagicCard } from '@/features/catalog/domain/types';
import { mapBulkSearchToInventoryInput } from '../../adapters/mappers/bulk-search-to-inventory.mapper';
import { BulkOperationType } from '@/lib/api/schema-types';
import {
  InventoryItemsDocument,
  InventoryMovementsDocument,
  IndicatorsInventoryItemsDocument,
  BulkLoadInventoryDocument,
} from '@/lib/api/generated/inventory.generated';
import { useInventorySearch } from '../hooks/use-inventory-search';
import { useInventoryIndicators } from '../hooks/use-inventory-indicators';
import InventoryMetrics from '../components/inventory-metrics';
import InventoryFilters from '../components/inventory-filters';
import InventoryGrid from '../components/inventory-grid';
import MovementsContent from './movements';
import PokemonCardDetailModal from '@/features/catalog/ui/components/pokemon-card-detail-modal';
import MagicCardDetailModal from '@/features/catalog/ui/components/magic-card-detail-modal';
import { BULK_ADJUSTMENT_OPTIONS } from '../../domain/constants';

const INVENTORY_TABS = {
  STOCK: 'stock',
  MOVEMENTS: 'movements',
} as const;

export default function Inventory() {
  const [activeTab, setActiveTab] = useState<string>(INVENTORY_TABS.STOCK);

  const {
    setSearch,
    handleFilterChange,
    dateRange,
    handleDateRangeChange,
    resetFilters,
    resetKey,
    filters,
    activeFilterCount,
    items,
    hasActiveFilters,
    selectedTCG,
    sortDescriptor,
    setSortDescriptor,
    page,
    setPage,
    totalPages,
    totalCount,
    loading,
    refetch,
  } = useInventorySearch();

  const { refresh: refreshIndicators, ...indicators } =
    useInventoryIndicators(selectedTCG);

  const [detailModalItem, setDetailModalItem] = useState<
    IPokemonCard | IMagicCard | null
  >(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isBulkAddDrawerOpen, setIsBulkAddDrawerOpen] = useState(false);
  const [bulkOperationType, setBulkOperationType] = useState<BulkOperationType>(
    BulkOperationType.ManualEntry
  );

  const toCatalogCard = useCallback(
    (item: IInventoryItem): IPokemonCard | IMagicCard => {
      if (item.tcg === 'MAGIC') {
        return {
          guid: item.cardGuid,
          name: item.name,
          edition: item.setName,
          collectorNumber: item.number,
          isFoil: false,
          rarity: item.rarity,
          sellPrice: item.sellPrice,
          availableStock: item.stock > 0,
          totalStock: item.stock,
          imageUri: item.imageUrl,
          variants: [
            {
              guid: item.guid,
              condition: item.condition,
              stock: item.stock,
              purchasePrice: item.purchasePrice,
              sellPrice: item.sellPrice,
            },
          ],
        };
      }
      return {
        guid: item.cardGuid,
        name: item.name,
        cardNumber: item.number,
        setName: item.setName,
        setCode: item.setCode,
        sellPrice: item.sellPrice,
        availableStock: item.stock > 0,
        totalStock: item.stock,
        imageUri: item.imageUrl,
        variants: [
          {
            guid: item.guid,
            condition: item.condition,
            stock: item.stock,
            purchasePrice: item.purchasePrice,
            sellPrice: item.sellPrice,
          },
        ],
      };
    },
    []
  );

  const handleItemPress = useCallback(
    (item: IInventoryItem) => {
      const catalogCard = toCatalogCard(item);
      setDetailModalItem(catalogCard);
      setIsDetailModalOpen(true);
    },
    [toCatalogCard]
  );

  const handleCloseDetailModal = useCallback(() => {
    setIsDetailModalOpen(false);
    setDetailModalItem(null);
    void refetch();
    void refreshIndicators();
  }, [refetch, refreshIndicators]);

  const [bulkLoadInventory, { loading: _bulkLoading }] = useMutation(
    BulkLoadInventoryDocument
  );

  const handleTabChange = useCallback((key: Key) => {
    setActiveTab(key as string);
  }, []);

  const handleBulkAddConfirm = useCallback(
    async (data: BulkSearchFormDataInventory, results: BulkCardResult[]) => {
      try {
        const input = mapBulkSearchToInventoryInput(
          data,
          results,
          selectedTCG,
          bulkOperationType
        );

        const response = await bulkLoadInventory({
          variables: { input },
          refetchQueries: [
            InventoryItemsDocument,
            InventoryMovementsDocument,
            IndicatorsInventoryItemsDocument,
          ],
        });

        if (response.data?.bulkLoadInventory.success) {
          const { createdCount, updatedCount, errors } =
            response.data.bulkLoadInventory;

          if (errors.length > 0) {
            toast.error(
              `Algunas cartas no se pudieron agregar: ${errors.join(', ')}`
            );
          } else {
            toast.success(
              `${createdCount} cartas creadas, ${updatedCount} actualizadas exitosamente`
            );
          }

          setIsBulkAddDrawerOpen(false);
          refetch();
          refreshIndicators();
        } else {
          toast.error('Error al procesar las cartas');
        }
      } catch (error) {
        console.error('Error in bulk add:', error);
        toast.error('Error al agregar cartas al inventario');
      }
    },
    [
      selectedTCG,
      bulkOperationType,
      bulkLoadInventory,
      refetch,
      refreshIndicators,
    ]
  );

  const handleBulkAddCancel = useCallback(() => {
    setIsBulkAddDrawerOpen(false);
  }, []);

  return (
    <>
      <EntitiesPage>
        <EntitiesPage.Toolbar label='Inventario de Cartas'>
          {activeTab === INVENTORY_TABS.STOCK && (
            <div className='flex gap-2'>
              <Button
                variant='bordered'
                startContent={<Icon icon='lucide:upload' />}
                onPress={() => setIsBulkAddDrawerOpen(true)}
              >
                Agregar bulk
              </Button>
              <Button
                className='text-white'
                style={{ backgroundColor: 'var(--color-accent)' }}
                startContent={<Icon icon='lucide:plus' />}
                onPress={() => setIsDetailModalOpen(true)}
              >
                Ajuste manual
              </Button>
            </div>
          )}
        </EntitiesPage.Toolbar>

        <EntitiesPage.CardContainer>
          <div className='mb-6 flex items-center justify-between'>
            <Tabs
              selectedKey={activeTab}
              onSelectionChange={handleTabChange}
              variant='underlined'
              classNames={{
                tabList: 'gap-6',
                cursor: 'bg-accent',
                tab: 'px-0 h-10',
                tabContent:
                  'group-data-[selected=true]:text-accent font-medium',
              }}
            >
              <Tab
                key={INVENTORY_TABS.STOCK}
                title={
                  <div className='flex items-center gap-2'>
                    <Icon icon='lucide:package' />
                    <span>Stock</span>
                  </div>
                }
              />
              <Tab
                key={INVENTORY_TABS.MOVEMENTS}
                title={
                  <div className='flex items-center gap-2'>
                    <Icon icon='lucide:arrow-left-right' />
                    <span>Movimientos</span>
                  </div>
                }
              />
            </Tabs>

            <div className='flex items-center gap-1'>
              {indicators.lastRefresh && (
                <span className='text-default-400 text-[11px]'>
                  Act.: {formatDateTime(indicators.lastRefresh, '—')}
                </span>
              )}
              <Tooltip content='Actualizar indicadores'>
                <Button
                  variant='light'
                  isIconOnly
                  size='sm'
                  onPress={refreshIndicators}
                  isLoading={indicators.loading}
                >
                  <Icon icon='lucide:refresh-cw' className='text-default-500' />
                </Button>
              </Tooltip>
            </div>
          </div>

          {activeTab === INVENTORY_TABS.STOCK && (
            <>
              <div className='mb-6'>
                <InventoryMetrics
                  totalStock={indicators.totalStock}
                  lastSellDate={indicators.lastSellDate}
                  avgDaysInInventory={indicators.avgDaysInInventory}
                  loading={indicators.loading}
                />
              </div>

              <div className='mb-6'>
                <InventoryFilters
                  onSearchChange={setSearch}
                  onFilterChange={handleFilterChange}
                  onDateRangeChange={handleDateRangeChange}
                  onReset={resetFilters}
                  hasActiveFilters={hasActiveFilters}
                  activeFilterCount={activeFilterCount}
                  resultCount={totalCount}
                  isLoading={loading}
                  selectedTCG={selectedTCG}
                  dateRange={dateRange}
                  filters={filters}
                  resetKey={resetKey}
                />
              </div>

              <InventoryGrid
                items={items}
                totalItems={totalCount}
                isLoading={loading}
                page={page}
                totalPages={totalPages}
                sortDescriptor={sortDescriptor}
                onPageChange={setPage}
                onSortChange={setSortDescriptor}
                onItemPress={handleItemPress}
              />
            </>
          )}

          {activeTab === INVENTORY_TABS.MOVEMENTS && <MovementsContent />}
        </EntitiesPage.CardContainer>
      </EntitiesPage>

      <PokemonCardDetailModal
        card={
          detailModalItem && 'setName' in detailModalItem
            ? detailModalItem
            : null
        }
        isOpen={
          isDetailModalOpen &&
          (detailModalItem === null || 'setName' in detailModalItem) &&
          selectedTCG === 'POKEMON'
        }
        onClose={handleCloseDetailModal}
      />

      <MagicCardDetailModal
        card={
          detailModalItem && 'edition' in detailModalItem
            ? detailModalItem
            : null
        }
        isOpen={
          isDetailModalOpen &&
          (detailModalItem === null || 'edition' in detailModalItem) &&
          selectedTCG === 'MAGIC'
        }
        onClose={handleCloseDetailModal}
      />

      <KidstopDrawer
        isOpen={isBulkAddDrawerOpen}
        onClose={handleBulkAddCancel}
        size='xl'
      >
        <DrawerContent>
          <DrawerHeader className='flex flex-col gap-3'>
            <div>
              <span className='text-accent text-lg font-semibold'>
                Agregar cartas en bulk
              </span>
              <p className='text-default-500 text-sm font-normal'>
                Búsqueda masiva de cartas para agregar al inventario
              </p>
            </div>
            <Select
              label='Tipo de operación'
              placeholder='Selecciona el tipo de operación'
              selectedKeys={[bulkOperationType]}
              onSelectionChange={(keys) => {
                const selected = Array.from(keys)[0] as BulkOperationType;
                setBulkOperationType(selected);
              }}
              size='sm'
              classNames={{}}
            >
              {BULK_ADJUSTMENT_OPTIONS.map((option) => (
                <SelectItem key={option.key} description={option.description}>
                  {option.label}
                </SelectItem>
              ))}
            </Select>
          </DrawerHeader>

          <DrawerBody>
            <BulkCardSearch
              variant='inventory'
              onConfirm={handleBulkAddConfirm}
              onCancel={handleBulkAddCancel}
              isOpen={isBulkAddDrawerOpen}
            />
          </DrawerBody>
        </DrawerContent>
      </KidstopDrawer>
    </>
  );
}
