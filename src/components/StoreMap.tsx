import React, { useEffect, useRef } from 'react';
import { MapPin, Phone, Instagram, Clock } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { motion } from 'motion/react';

export function StoreMap() {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Cargar Leaflet dinámicamente
    const loadLeaflet = async () => {
      if (typeof window !== 'undefined') {
        // Cargar CSS de Leaflet
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);

        // Cargar JS de Leaflet
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = initMap;
        document.head.appendChild(script);
      }
    };

    const initMap = () => {
      if (mapRef.current && (window as any).L) {
        const L = (window as any).L;
        
        // Coordenadas de Posadas, Misiones: 27°26'13.4"S 55°54'46.8"W
        const lat = -27.437056;
        const lng = -55.913;

        const map = L.map(mapRef.current).setView([lat, lng], 15);

        // Agregar tiles de OpenStreetMap
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        // Crear un ícono personalizado
        const customIcon = L.divIcon({
          html: `
            <div style="
              background: #94BBB4;
              border-radius: 50%;
              width: 40px;
              height: 40px;
              display: flex;
              align-items: center;
              justify-content: center;
              border: 3px solid white;
              box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            ">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
              </svg>
            </div>
          `,
          className: 'custom-marker',
          iconSize: [40, 40],
          iconAnchor: [20, 40]
        });

        // Agregar marcador
        const marker = L.marker([lat, lng], { icon: customIcon }).addTo(map);

        // Popup con información
        marker.bindPopup(`
          <div style="text-align: center; padding: 10px;">
            <h3 style="color: #94BBB4; margin-bottom: 8px;">🌿 Organic Store</h3>
            <p style="margin: 4px 0;"><strong>📍 Posadas, Misiones</strong></p>
            <p style="margin: 4px 0;">📱 3764888611</p>
            <p style="margin: 4px 0;">🚚 Hacemos envíos a domicilio</p>
          </div>
        `).openPopup();

        // Ajustar el mapa al contenedor
        setTimeout(() => {
          map.invalidateSize();
        }, 100);
      }
    };

    loadLeaflet();
  }, []);

  const handleWhatsAppContact = () => {
    window.open('https://wa.me/5493764888611?text=Hola! Me gustaría conocer más sobre la ubicación de la tienda y horarios de atención', '_blank');
  };

  const handleInstagramContact = () => {
    window.open('https://www.instagram.com/organicstore.arg/', '_blank');
  };

  const handleGetDirections = () => {
    // Abrir en Google Maps
    window.open('https://www.google.com/maps?q=-27.437056,-55.913', '_blank');
  };

  return (
    <motion.section 
      className="py-16 px-4"
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: true }}
    >
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            📍 Nuestra Ubicación
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Te esperamos en Posadas, Misiones. Hacemos envíos a domicilio en toda la ciudad
            para que disfrutes de nuestros productos orgánicos desde la comodidad de tu hogar.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Mapa */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <Card className="glass-card border-white/30 overflow-hidden">
              <div 
                ref={mapRef} 
                className="w-full h-96 bg-[var(--organic-accent)] rounded-lg"
                style={{ minHeight: '400px' }}
              />
            </Card>
          </motion.div>

          {/* Información de contacto */}
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
          >
            <Card className="glass-card border-white/30 p-6">
              <h3 className="text-2xl font-bold text-foreground mb-4 flex items-center">
                <MapPin className="h-6 w-6 mr-2 text-[var(--organic-primary)]" />
                Organic Store
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <MapPin className="h-5 w-5 text-[var(--organic-primary)] mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">Dirección</p>
                    <p className="text-muted-foreground">
                      Posadas, Misiones, Argentina<br />
                      <span className="text-sm">27°26'13.4"S 55°54'46.8"W</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Phone className="h-5 w-5 text-[var(--organic-primary)] mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">WhatsApp</p>
                    <p className="text-muted-foreground">3764888611</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Instagram className="h-5 w-5 text-[var(--organic-primary)] mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">Instagram</p>
                    <p className="text-muted-foreground">@organicstore.arg</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Clock className="h-5 w-5 text-[var(--organic-primary)] mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">Horarios</p>
                    <p className="text-muted-foreground">
                      Lun - Vie: 8:00 - 18:00<br />
                      Sáb: 8:00 - 14:00<br />
                      Dom: Cerrado
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Botones de acción */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Button
                onClick={handleGetDirections}
                className="bg-[var(--organic-primary)] hover:bg-[var(--organic-primary-dark)] text-white"
              >
                <MapPin className="h-4 w-4 mr-2" />
                Cómo Llegar
              </Button>

              <Button
                onClick={handleWhatsAppContact}
                variant="outline"
                className="border-green-500 text-green-600 hover:bg-green-50"
              >
                <Phone className="h-4 w-4 mr-2" />
                Contactar
              </Button>
            </div>

            {/* Servicios */}
            <Card className="glass-card border-white/30 p-6">
              <h4 className="font-semibold text-foreground mb-3">🚚 Servicios</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-[var(--organic-primary)] rounded-full"></div>
                  <span>Envíos a domicilio en Posadas</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-[var(--organic-primary)] rounded-full"></div>
                  <span>Retiro en tienda sin costo</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-[var(--organic-primary)] rounded-full"></div>
                  <span>Asesoramiento nutricional</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-[var(--organic-primary)] rounded-full"></div>
                  <span>Productos 100% orgánicos</span>
                </div>
              </div>
            </Card>

            {/* Redes sociales */}
            <div className="flex space-x-4">
              <Button
                onClick={handleInstagramContact}
                variant="outline"
                className="flex-1 border-pink-500 text-pink-600 hover:bg-pink-50"
              >
                <Instagram className="h-4 w-4 mr-2" />
                Instagram
              </Button>
              
              <Button
                onClick={handleWhatsAppContact}
                variant="outline"
                className="flex-1 border-green-500 text-green-600 hover:bg-green-50"
              >
                <Phone className="h-4 w-4 mr-2" />
                WhatsApp
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}