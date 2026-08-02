// components/map-picker.tsx
'use client'

import { useState } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// Fix default marker icon issue in Next.js + Leaflet
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})
L.Marker.prototype.options.icon = DefaultIcon

interface MapPickerProps {
  defaultLat?: number
  defaultLng?: number
  onLocationChange: (lat: number, lng: number) => void
}

function LocationClick({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

export default function MapPicker({ defaultLat = 19.4326, defaultLng = -99.1332, onLocationChange }: MapPickerProps) {
  const [position, setPosition] = useState<[number, number]>([defaultLat, defaultLng])

  const handleSelect = (lat: number, lng: number) => {
    setPosition([lat, lng])
    onLocationChange(lat, lng)
  }

  return (
    <div className="h-[250px] w-full rounded-md overflow-hidden border relative z-0">
      <MapContainer center={position} zoom={13} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={position} />
        <LocationClick onSelect={handleSelect} />
      </MapContainer>
    </div>
  )
}
