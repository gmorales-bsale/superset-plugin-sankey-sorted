/**
 * transformProps.js
 *
 * Converts Superset QueryData into the ECharts Sankey option.
 * Key feature: nodes are sorted ALPHABETICALLY so the chart
 * respects the natural string order (chronological for years,
 * logical for labelled ranges like "0 - 1 años", "1 - 2 años", etc.)
 */

export default function transformProps(chartProps) {
  const { width, height, queriesData, formData, hooks } = chartProps;

  const {
    source: sourceCol = 'source',
    target: targetCol = 'target',
    metric,
    colorScheme = 'SUPERSET_DEFAULT',
    sortNodes = 'alphabetical',
    nodeWidth = 20,
    nodeGap = 8,
    showValues = false,
    sliceId,
  } = formData;

  const rawData = queriesData[0]?.data || [];

  // ── Resolve metric column name ────────────────────────────────────────────
  let valueCol = 'value';
  if (metric) {
    if (typeof metric === 'string') {
      valueCol = metric;
    } else if (metric.label) {
      valueCol = metric.label;
    } else if (metric.column?.column_name) {
      valueCol = metric.column.column_name;
    }
  }

  // ── Build links ───────────────────────────────────────────────────────────
  const links = rawData
    .map(row => ({
      source: String(row[sourceCol] ?? ''),
      target: String(row[targetCol] ?? ''),
      value:  Number(row[valueCol]  ?? 0),
    }))
    .filter(l => l.source && l.target && l.value > 0);

  if (!links.length) {
    return { width, height, echartOptions: {} };
  }

  // ── Extract unique node names ─────────────────────────────────────────────
  const sourceNames = [...new Set(links.map(l => l.source))];
  const targetNames = [...new Set(links.map(l => l.target))];
  const allNames    = [...new Set([...sourceNames, ...targetNames])];

  // ── Sort nodes according to sortNodes setting ─────────────────────────────
  let sortedNames;
  if (sortNodes === 'alphabetical') {
    // Natural sort: handles "2 - 4 años" < "10 - 12 años" correctly
    sortedNames = [...allNames].sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
    );
  } else if (sortNodes === 'alphabetical_desc') {
    sortedNames = [...allNames].sort((a, b) =>
      b.localeCompare(a, undefined, { numeric: true, sensitivity: 'base' })
    );
  } else {
    // 'none' → keep arrival order (same as old sort_by_metric: false)
    sortedNames = allNames;
  }

  const nodes = sortedNames.map(name => ({ name }));

  // ── Color palette (simple cycle) ─────────────────────────────────────────
  const PALETTES = {
    SUPERSET_DEFAULT: [
      '#1f77b4','#ff7f0e','#2ca02c','#d62728','#9467bd',
      '#8c564b','#e377c2','#7f7f7f','#bcbd22','#17becf',
    ],
    presetColors: [
      '#5470c6','#91cc75','#fac858','#ee6666','#73c0de',
      '#3ba272','#fc8452','#9a60b4','#ea7ccc','#48b8d0',
    ],
    supersetColors: [
      '#00A699','#F5A623','#7B68EE','#E74C3C','#2ECC71',
      '#3498DB','#E67E22','#9B59B6','#1ABC9C','#E91E63',
    ],
  };
  const palette = PALETTES[colorScheme] || PALETTES.SUPERSET_DEFAULT;
  const colorMap = {};
  sortedNames.forEach((name, i) => {
    colorMap[name] = palette[i % palette.length];
  });
  const coloredNodes = nodes.map(n => ({ ...n, itemStyle: { color: colorMap[n.name] } }));

  // ── ECharts option ────────────────────────────────────────────────────────
  const echartOptions = {
    tooltip: {
      trigger: 'item',
      triggerOn: 'mousemove',
      formatter: params => {
        if (params.dataType === 'edge') {
          return `${params.data.source} → ${params.data.target}: <b>${params.data.value.toLocaleString()}</b>`;
        }
        return `${params.name}: <b>${params.value?.toLocaleString() ?? ''}</b>`;
      },
    },
    series: [
      {
        type: 'sankey',
        top: 20,
        bottom: 20,
        left: 80,
        right: 120,
        nodeWidth,
        nodeGap,
        // ← Pass explicit nodes array in our desired order
        data: coloredNodes,
        links,
        // ← 'none' tells ECharts to respect the data array order
        sort: 'none',
        emphasis: {
          focus: 'adjacency',
        },
        lineStyle: {
          color: 'gradient',
          curveness: 0.5,
          opacity: 0.4,
        },
        label: {
          show: true,
          position: 'right',
          fontSize: 12,
        },
      },
    ],
  };

  return { width, height, echartOptions };
}
