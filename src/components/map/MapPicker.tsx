import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import { Icon, LatLng } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Button } from '@/components/ui/button';
import { MapPin, Crosshair, X } from 'lucide-react';
import { Input } from '@/components/ui/input';

// Fix for default marker icon
const defaultIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface MapPickerProps {
  initialPosition?: { lat: number; lng: number } | null;
  onPositionChange: (lat: number, lng: number, address: string) => void;
  onClose?: () => void;
  fullscreen?: boolean;
}

// Component to handle map events
function MapClickHandler({ onPositionChange }: { onPositionChange: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPositionChange(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// Component to recenter map
function RecenterButton({ position }: { position: LatLng | null }) {
  const map = useMap();
  
  const handleRecenter = () => {
    if (position) {
      map.flyTo(position, 16);
    }
  };
  
  return (
    <Button
      type="button"
      variant="secondary"
      size="icon"
      className="absolute bottom-20 right-3 z-[1000] shadow-lg"
      onClick={handleRecenter}
    >
      <Crosshair className="w-4 h-4" />
    </Button>
  );
}

export function MapPicker({ initialPosition, onPositionChange, onClose, fullscreen = false }: MapPickerProps) {
  const [position, setPosition] = useState<LatLng | null>(
    initialPosition ? new LatLng(initialPosition.lat, initialPosition.lng) : null
  );
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [geolocating, setGeolocating] = useState(false);
  
  // Default center: Dakar
  const defaultCenter: [number, number] = [14.6937, -17.44406];
  
  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        { headers: { 'Accept-Language': 'fr' } }
      );
      const data = await response.json();
      const displayName = data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      setAddress(displayName);
      return displayName;
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    } finally {
      setLoading(false);
    }
  };
  
  const handlePositionChange = async (lat: number, lng: number) => {
    const newPos = new LatLng(lat, lng);
    setPosition(newPos);
    const addr = await reverseGeocode(lat, lng);
    onPositionChange(lat, lng, addr);
  };
  
  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      alert("La géolocalisation n'est pas supportée par votre navigateur.");
      return;
    }
    
    setGeolocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        await handlePositionChange(latitude, longitude);
        setGeolocating(false);
      },
      (error) => {
        console.error('Geolocation error:', error);
        alert("Autorisation refusée — veuillez entrer manuellement votre adresse ou réessayer.");
        setGeolocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };
  
  const containerClass = fullscreen 
    ? "fixed inset-0 z-50 bg-background flex flex-col"
    : "relative h-80 rounded-2xl overflow-hidden";
  
  return (
    <div className={containerClass}>
      {fullscreen && (
        <div className="flex items-center justify-between p-4 border-b border-border bg-card">
          <h2 className="font-bold text-lg">Choisir l'adresse</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>
      )}
      
      <div className="flex-1 relative">
        <MapContainer
          center={position ? [position.lat, position.lng] : defaultCenter}
          zoom={position ? 16 : 12}
          className="h-full w-full"
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onPositionChange={handlePositionChange} />
          {position && <Marker position={position} icon={defaultIcon} />}
          <RecenterButton position={position} />
        </MapContainer>
        
        {/* Location button */}
        <Button
          type="button"
          variant="default"
          size="sm"
          className="absolute top-3 right-3 z-[1000] shadow-lg gap-2"
          onClick={handleUseMyLocation}
          disabled={geolocating}
        >
          <MapPin className="w-4 h-4" />
          {geolocating ? 'Localisation...' : 'Ma position'}
        </Button>
        
        {/* Instructions overlay */}
        {!position && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-[999] pointer-events-none">
            <div className="bg-card p-4 rounded-2xl shadow-xl text-center max-w-xs">
              <MapPin className="w-8 h-8 text-primary mx-auto mb-2" />
              <p className="font-medium text-foreground">Touchez la carte pour placer le marqueur</p>
              <p className="text-sm text-muted-foreground mt-1">ou utilisez "Ma position"</p>
            </div>
          </div>
        )}
      </div>
      
      {/* Address display and confirm */}
      {fullscreen && (
        <div className="p-4 bg-card border-t border-border space-y-3">
          {address && (
            <div className="flex items-start gap-2">
              <MapPin className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <p className="text-sm text-foreground">{loading ? 'Chargement de l\'adresse...' : address}</p>
            </div>
          )}
          <Button 
            variant="cta" 
            onClick={onClose}
            disabled={!position}
          >
            Confirmer l'adresse
          </Button>
        </div>
      )}
    </div>
  );
}
