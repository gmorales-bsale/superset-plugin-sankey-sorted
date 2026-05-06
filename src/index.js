/**
 * Superset Dynamic Plugin: Sankey Sorted
 *
 * Registers a new viz type "sankey_sorted" that renders a Sankey diagram
 * with alphabetically-sorted nodes, allowing charts to appear in
 * chronological / logical order instead of by metric value.
 *
 * Installation:
 *   1. Build: npm run build  →  dist/index.js
 *   2. Host dist/index.js in an accessible URL (e.g., Nginx or S3)
 *   3. In Superset Admin → Plugins → add the URL
 */

import React from 'react';
import SankeySortedChart from './SankeySortedChart';
import transformProps from './transformProps';

// ── Control panel definition ──────────────────────────────────────────────
const controlPanel = {
  controlPanelSections: [
    {
      label: 'Query',
      expanded: true,
      controlSetRows: [
        [
          {
            name: 'source',
            config: {
              type: 'SelectControl',
              label: 'Source',
              description: 'Columna origen del flujo',
              mapStateToProps: state => ({
                choices: (state.datasource?.columns || [])
                  .filter(c => c.groupby)
                  .map(c => [c.column_name, c.column_name]),
              }),
              validators: [v => (!v ? 'Requerido' : null)],
            },
          },
          {
            name: 'target',
            config: {
              type: 'SelectControl',
              label: 'Target',
              description: 'Columna destino del flujo',
              mapStateToProps: state => ({
                choices: (state.datasource?.columns || [])
                  .filter(c => c.groupby)
                  .map(c => [c.column_name, c.column_name]),
              }),
              validators: [v => (!v ? 'Requerido' : null)],
            },
          },
        ],
        ['metric', 'row_limit'],
        ['adhoc_filters'],
      ],
    },
    {
      label: 'Opciones de visualización',
      expanded: true,
      controlSetRows: [
        [
          {
            name: 'sortNodes',
            config: {
              type: 'SelectControl',
              label: 'Ordenar nodos',
              description: 'Criterio de orden de los nodos en el diagrama',
              default: 'alphabetical',
              choices: [
                ['alphabetical',      'Alfabético (A → Z)'],
                ['alphabetical_desc', 'Alfabético inverso (Z → A)'],
                ['none',              'Sin ordenar (orden de datos)'],
              ],
            },
          },
        ],
        [
          {
            name: 'nodeWidth',
            config: {
              type: 'SliderControl',
              label: 'Ancho de nodo',
              default: 20,
              min: 5,
              max: 60,
              step: 1,
            },
          },
          {
            name: 'nodeGap',
            config: {
              type: 'SliderControl',
              label: 'Separación entre nodos',
              default: 8,
              min: 2,
              max: 40,
              step: 1,
            },
          },
        ],
        ['color_scheme'],
      ],
    },
  ],
};

// ── Chart component wrapper ───────────────────────────────────────────────
function ChartWrapper(props) {
  const transformed = transformProps(props);
  return React.createElement(SankeySortedChart, transformed);
}

// ── Plugin definition ─────────────────────────────────────────────────────
const plugin = {
  // Superset uses this key to identify the viz type
  key: 'sankey_sorted',
  // Human-readable name shown in the chart type picker
  name: 'Sankey (orden personalizado)',
  // Short description
  description:
    'Diagrama Sankey con nodos ordenados alfabéticamente o por criterio personalizado.',
  // Thumbnail (base64 SVG or URL)
  thumbnail:
    'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgNjAiPjxyZWN0IHg9IjUiIHk9IjUiIHdpZHRoPSIxMCIgaGVpZ2h0PSI1MCIgZmlsbD0iIzU0NzBjNiIvPjxyZWN0IHg9Ijg1IiB5PSI1IiB3aWR0aD0iMTAiIGhlaWdodD0iMjIiIGZpbGw9IiM5MWNjNzUiLz48cmVjdCB4PSI4NSIgeT0iMzMiIHdpZHRoPSIxMCIgaGVpZ2h0PSIyMiIgZmlsbD0iI2ZhYzg1OCIvPjxwYXRoIGQ9Ik0xNSAxMCBRNTAgMTAgODUgMTAiIHN0cm9rZT0iIzU0NzBjNiIgc3Ryb2tlLXdpZHRoPSIxMiIgZmlsbD0ibm9uZSIgb3BhY2l0eT0iMC40Ii8+PHBhdGggZD0iTTE1IDQwIFE1MCA0MCA4NSA0MCIgc3Ryb2tlPSIjNTQ3MGM2IiBzdHJva2Utd2lkdGg9IjEyIiBmaWxsPSJub25lIiBvcGFjaXR5PSIwLjQiLz48L3N2Zz4=',
  // Whether this plugin loads asynchronously
  loadingTimeout: 0,
  // React component to render
  Chart: ChartWrapper,
  // Control panel configuration
  controlPanel,
  // Query object builder
  buildQuery(formData) {
    return {
      datasource: formData.datasource,
      viz_type: formData.viz_type,
      queries: [
        {
          columns: [
            { column_name: formData.source },
            { column_name: formData.target },
          ],
          metrics: [formData.metric],
          filters: formData.adhoc_filters || [],
          row_limit: formData.row_limit || 10000,
          orderby: [],
        },
      ],
    };
  },
};

export default plugin;
