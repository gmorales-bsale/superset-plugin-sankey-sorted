import React, { useEffect, useRef, useCallback } from 'react';
import * as echarts from 'echarts';

export default function SankeySortedChart(props) {
  const { width, height, echartOptions, onContextMenu } = props;
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  const initChart = useCallback(() => {
    if (!chartRef.current) return;
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current, null, { renderer: 'svg' });
    }
    chartInstance.current.setOption(echartOptions, true);
  }, [echartOptions]);

  useEffect(() => {
    initChart();
    return () => {
      if (chartInstance.current) {
        chartInstance.current.dispose();
        chartInstance.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (chartInstance.current) {
      chartInstance.current.setOption(echartOptions, true);
    }
  }, [echartOptions]);

  useEffect(() => {
    if (chartInstance.current) {
      chartInstance.current.resize({ width, height });
    }
  }, [width, height]);

  if (!echartOptions || !echartOptions.series) {
    return (
      <div
        style={{
          width,
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#666',
          fontSize: 14,
        }}
      >
        Sin datos para mostrar
      </div>
    );
  }

  return (
    <div
      ref={chartRef}
      style={{ width, height }}
    />
  );
}
