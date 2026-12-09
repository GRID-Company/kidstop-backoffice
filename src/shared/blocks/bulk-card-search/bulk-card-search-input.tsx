'use client';

import { Button, Select, SelectItem, Textarea } from '@heroui/react';
import { Icon } from '@iconify/react';
import { TCG_TYPES, TCGType } from '@/lib/types/tcg.types';
import { CardListFormat } from '@/lib/api/schema-types';
import { BulkCardSearchInputProps } from './types';

const FORMAT_OPTIONS_BY_TCG: Record<
  TCGType,
  { key: CardListFormat; label: string }[]
> = {
  [TCG_TYPES.MAGIC]: [
    { key: CardListFormat.Moxfield, label: 'Moxfield' },
    { key: CardListFormat.Scryfall, label: 'Scryfall' },
    { key: CardListFormat.Manabox, label: 'ManaBox' },
    { key: CardListFormat.Archidekt, label: 'Archidekt' },
    { key: CardListFormat.MtgAppCsv, label: 'MTG App (CSV)' },
  ],
  [TCG_TYPES.POKEMON]: [
    { key: CardListFormat.Limitless, label: 'Limitless TCG' },
  ],
};

const COPY_BY_FORMAT: Record<
  CardListFormat,
  { placeholder: string; description: string; ariaLabel: string }
> = {
  [CardListFormat.Moxfield]: {
    placeholder: `1 Lightning Bolt (4ED) 208
3 Counterspell (MH2) 267
4 Island (UNF) 236`,
    description: 'Formato Moxfield: [cant] [nombre] ([set]) [núm]',
    ariaLabel: 'Lista de cartas en formato Moxfield',
  },
  [CardListFormat.Scryfall]: {
    placeholder: `4 Lightning Bolt
2 Counterspell
1 Sol Ring`,
    description: 'Formato Scryfall: [cant] [nombre]',
    ariaLabel: 'Lista de cartas en formato Scryfall',
  },
  [CardListFormat.Manabox]: {
    placeholder: `3 Verdant Catacombs (MH2) 260
1 Sol Ring (C21) 125
2 Forest (BLB) 393`,
    description: 'Formato ManaBox: [cant] [nombre] ([set]) [núm]',
    ariaLabel: 'Lista de cartas en formato ManaBox',
  },
  [CardListFormat.Archidekt]: {
    placeholder: `1x Sol Ring (sld) 2807 [Ramp]
2x Command Tower (cmm) 347
4x Island (unf) 236`,
    description:
      'Formato Archidekt: [cant]x [nombre] ([set]) [núm] [categorías opcionales]',
    ariaLabel: 'Lista de cartas en formato Archidekt',
  },
  [CardListFormat.MtgAppCsv]: {
    placeholder: `2,Sol Ring,C21,Commander 2021,125
1,Command Tower,CMM,Commander Masters,347`,
    description:
      'Formato MTG App (CSV): [cant],[nombre],[set],...,[núm] — una carta por línea',
    ariaLabel: 'Lista de cartas en formato CSV de MTG App',
  },
  [CardListFormat.Limitless]: {
    placeholder: `3 Mega Charizard Y ex ASC 22
2 Iono PAL 185
4 Rare Candy SVI 191`,
    description: 'Formato Limitless: [cant] [nombre] [set] [núm]',
    ariaLabel: 'Lista de cartas en formato Limitless TCG',
  },
};

export default function BulkCardSearchInput({
  value,
  onChange,
  onSearch,
  onClear,
  isLoading,
  tcgType,
  format,
  onFormatChange,
  isDisabled = false,
}: BulkCardSearchInputProps) {
  const canSearch = value.trim().length > 0 && !isLoading;
  const formatOptions = FORMAT_OPTIONS_BY_TCG[tcgType];
  const copy = COPY_BY_FORMAT[format];

  return (
    <div className='flex flex-col gap-4'>
      {formatOptions.length > 1 && (
        <Select
          label='Formato de la lista'
          size='sm'
          selectedKeys={[format]}
          onChange={(e) => onFormatChange(e.target.value as CardListFormat)}
          disallowEmptySelection
          isDisabled={isDisabled || isLoading}
          className='max-w-xs'
          aria-label='Formato de la lista de cartas'
        >
          {formatOptions.map((option) => (
            <SelectItem key={option.key}>{option.label}</SelectItem>
          ))}
        </Select>
      )}

      <Textarea
        label='Lista de cartas'
        placeholder={copy.placeholder}
        value={value}
        onValueChange={onChange}
        minRows={6}
        maxRows={16}
        description={copy.description}
        aria-label={copy.ariaLabel}
        isDisabled={isDisabled || isLoading}
      />

      <div className='flex gap-2'>
        <Button
          className='text-white'
          style={{ backgroundColor: 'var(--color-accent)' }}
          startContent={!isLoading && <Icon icon='lucide:search' />}
          onPress={onSearch}
          isDisabled={!canSearch || isDisabled}
          isLoading={isLoading}
        >
          {isLoading ? 'Buscando...' : 'Buscar cartas'}
        </Button>
        {value.trim().length > 0 && (
          <Button
            variant='flat'
            startContent={<Icon icon='lucide:trash-2' />}
            onPress={onClear}
            isDisabled={isLoading}
          >
            Limpiar
          </Button>
        )}
      </div>
    </div>
  );
}
