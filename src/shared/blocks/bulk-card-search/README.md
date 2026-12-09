# Bulk Card Search Component

Componente compartido para búsqueda masiva de cartas con soporte para múltiples formatos de listas (Moxfield, Scryfall, ManaBox, Archidekt y MTG App CSV en Magic; Limitless en Pokémon).

## Características

- ✅ Búsqueda masiva con parsing automático de listas
- ✅ Selector de formato por TCG (Magic: Moxfield/Scryfall/ManaBox/Archidekt/MTG App CSV; Pokémon: Limitless)
- ✅ Líneas que no parsean (`unparsedLines`) se muestran como cartas de error removibles
- ✅ Cards expandibles con best match + related cards
- ✅ Selección de cartas alternativas mediante radio group
- ✅ Configuración por carta: condición, cantidad, precio
- ✅ Validación completa con Zod y react-hook-form
- ✅ Variantes: purchases (oferta) e inventory (precio de venta)
- ✅ Compound components pattern para flexibilidad

## Uso

### Variante Purchases

```tsx
import BulkCardSearch from '@/shared/blocks/bulk-card-search';
import { BulkSearchFormDataPurchases } from '@/shared/blocks/bulk-card-search/schemas';

function PurchaseComponent() {
  const handleConfirm = (data: BulkSearchFormDataPurchases) => {
    // Procesar cartas agregadas
    console.log(data.cards);
  };

  return (
    <BulkCardSearch
      variant='purchases'
      onConfirm={handleConfirm}
      onCancel={() => console.log('Cancelled')}
      isOpen={true}
    />
  );
}
```

### Variante Inventory

```tsx
import BulkCardSearch from '@/shared/blocks/bulk-card-search';
import { BulkSearchFormDataInventory } from '@/shared/blocks/bulk-card-search/schemas';

function InventoryComponent() {
  const handleConfirm = (data: BulkSearchFormDataInventory) => {
    // Procesar cartas agregadas
    console.log(data.cards);
  };

  return (
    <BulkCardSearch
      variant='inventory'
      onConfirm={handleConfirm}
      onCancel={() => console.log('Cancelled')}
      isOpen={true}
    />
  );
}
```

## Estructura de Datos

### Input (Purchases)

```typescript
{
  searchText: string;
  cards: Array<{
    selectedCardGuid: string;
    condition: CardCondition;
    quantity: number;
    offerPrice: number;
  }>;
}
```

### Input (Inventory)

```typescript
{
  searchText: string;
  cards: Array<{
    selectedCardGuid: string;
    condition: CardCondition;
    quantity: number;
    publicPrice: number;
  }>;
}
```

## Formato de Entrada

### Pokémon (Limitless)

```
3 Mega Charizard Y ex ASC 22
2 Iono PAL 185
4 Rare Candy SVI 191
```

### Magic (Moxfield — default)

```
1 Lightning Bolt (4ED) 208
3 Counterspell (MH2) 267
4 Island (UNF) 236
```

### Magic (Scryfall)

```
4 Lightning Bolt
2 Counterspell
```

### Magic (ManaBox)

```
3 Verdant Catacombs (MH2) 260
1 Sol Ring (C21) 125
```

### Magic (Archidekt)

```
1x Sol Ring (sld) 2807 [Late Game Ramp]
2x Command Tower (cmm) 347
```

### Magic (MTG App CSV)

```
2,Sol Ring,C21,Commander 2021,125
1,Command Tower,CMM,Commander Masters,347
```

El formato se pasa como `input.format` en `magicBatchCardSearch` /
`pokemonBatchCardSearch`; el backend (`parseCardList`) hace el parsing y
devuelve `unparsedLines` con las líneas que no reconoció.

## Arquitectura

```
bulk-card-search/
├── index.tsx                      # Componente raíz (compound)
├── types.ts                       # Tipos TypeScript
├── schemas.ts                     # Schemas Zod
├── bulk-card-search-input.tsx     # Input de texto
├── bulk-card-search-results.tsx   # Lista de resultados
├── bulk-card-result-card.tsx      # Card individual
├── bulk-card-related-selector.tsx # Selector de alternativas
├── bulk-card-form-controls.tsx    # Inputs de configuración
├── hooks/
│   ├── use-bulk-card-search.ts    # Hook para API
│   └── use-bulk-search-form.ts    # Hook para formulario
└── api/
    └── bulk-search.gql            # Queries GraphQL
```

## Integraciones

### Purchases (`/compras/nueva`)

- Toggle "Búsqueda avanzada" en sección "Agregar cartas"
- Variante: `purchases`
- Campos: condición, cantidad, oferta

### Inventory (`/inventario`)

- Botón "Agregar bulk" en toolbar
- Drawer con componente
- Variante: `inventory`
- Campos: condición, cantidad, precio de venta

## Validaciones

- Texto de búsqueda requerido
- Al menos una carta configurada
- Cantidad mínima: 1
- Precio mínimo: 0.01 (no se permiten precios en 0)
- Condición requerida

## Estados Visuales

- **Sin configurar**: border-l-4 warning (naranja) - requiere atención
- **Configurado**: border-l-4 success (verde) cuando tiene GUID, condición, cantidad > 0 y precio > 0
- **Error**: border danger con mensaje
- **Sin coincidencia**: border warning
- **Expandido**: background subtle
- **Botón confirmar**: deshabilitado si hay cartas sin configurar

## Notas Técnicas

- Usa `useFieldArray` de react-hook-form para manejo de lista
- Persistencia de datos si se cierra sin confirmar
- Backend maneja parsing de formatos
- Cierre automático al confirmar
- Soporte para cards sin related cards
