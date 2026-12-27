import { useEffect, useRef, useState } from 'react';
import type { Map as LeafletMap, Marker } from 'leaflet';
import points from '../../server/demo-points.json';
import 'leaflet/dist/leaflet.css';

export type PickupPoint = typeof points[number];

export default function PickupMap({ selected, onSelect }: { selected: string; onSelect: (point: PickupPoint | null) => void }) {
  const [city, setCity] = useState(points.find(point => point.id === selected)?.city || 'Москва');
  const [mapError, setMapError] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const markers = useRef(new Map<string, Marker>());
  const callback = useRef(onSelect); callback.current = onSelect;
  const selection = useRef(selected); selection.current = selected;

  useEffect(() => {
    let active = true;
    const activeMarkers = markers.current;
    const resize = new ResizeObserver(() => map.current?.invalidateSize());
    if (container.current) resize.observe(container.current);
    void import('leaflet').then(L => {
      if (!active || !container.current) return;
      const visible = points.filter(point => point.city === city);
      const instance = L.map(container.current, { scrollWheelZoom: false }).setView([visible[0].lat, visible[0].lng], 13);
      map.current = instance;
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 19 }).addTo(instance);
      for (const [index, point] of visible.entries()) {
        const marker = L.marker([point.lat, point.lng], {
          title: `Выбрать ${point.name}`, alt: `Выбрать ${point.name}`, keyboard: true,
          icon: L.divIcon({ className: 'co-map-marker', html: `<span>${index + 1}</span>`, iconSize: [36, 44], iconAnchor: [18, 44] }),
        }).addTo(instance);
        marker.on('click', () => callback.current(point));
        marker.bindTooltip(point.name);
        activeMarkers.set(point.id, marker);
        marker.getElement()?.setAttribute('aria-label', `Выбрать ${point.name}`);
        marker.getElement()?.setAttribute('aria-pressed', String(point.id === selection.current));
        marker.getElement()?.classList.toggle('is-selected', point.id === selection.current);
      }
      if (visible.length > 1) instance.fitBounds(visible.map(point => [point.lat, point.lng]), { padding: [45, 45], maxZoom: 14 });
      setMapError(false);
    }).catch(() => { if (active) setMapError(true); });
    return () => { active = false; resize.disconnect(); map.current?.remove(); map.current = null; activeMarkers.clear(); };
  }, [city]);

  useEffect(() => {
    for (const [id, marker] of markers.current) {
      marker.getElement()?.classList.toggle('is-selected', id === selected);
      marker.getElement()?.setAttribute('aria-pressed', String(id === selected));
    }
    const point = points.find(item => item.id === selected);
    if (point && map.current && point.city === city) map.current.panTo([point.lat, point.lng]);
  }, [selected, city]);

  return <div className="co-map-picker">
    <label className="co-city-label">Город для проверки<select value={city} onChange={event => { setCity(event.target.value); onSelect(null); }}>{[...new Set(points.map(point => point.city))].map(value => <option key={value}>{value}</option>)}</select></label>
    <p className="co-hint">Нажмите на точку карты или выберите пункт из списка. Все точки тестовые, отправка из них не выполняется.</p>
    <div className="co-map" ref={container} role="region" aria-label="Карта тестовых пунктов выдачи" />
    {mapError && <p className="co-error">Карта не загрузилась. Пункт можно выбрать в списке ниже.</p>}
    <div className="co-point-list" role="group" aria-label="Пункты выдачи">{points.filter(point => point.city === city).map((point, index) => <button key={point.id} type="button" className={`co-point ${selected === point.id ? 'is-selected' : ''}`} aria-pressed={selected === point.id} onClick={() => onSelect(point)}><span className="co-point-number">{index + 1}</span><span><strong>{point.name}</strong><small>{point.address}<br />{point.hours}</small></span><span>{selected === point.id ? '✓' : '+'}</span></button>)}</div>
    {selected && <p className="co-selected-point" role="status">Выбран: {points.find(point => point.id === selected)?.name}, {points.find(point => point.id === selected)?.city}</p>}
    <p className="co-hint">В демке — OpenStreetMap и тестовые точки. Яндекс-карта и действующие ПВЗ подключаются отдельно.</p>
  </div>;
}
