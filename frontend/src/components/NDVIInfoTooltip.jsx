import React from 'react';
import { InfoWindow } from '@react-google-maps/api';

export function NDVIInfoTooltip({ latLng, ndvi, vegetationType }) {
  return latLng && ndvi !== null && vegetationType ? (
    <InfoWindow position={latLng}>
      <div>
        <div style={{color:"black"}}><strong >NDVI:</strong> {ndvi}</div>
        <div style={{color:"black"}}><strong>Vegetation:</strong> {vegetationType}</div>
      </div>
    </InfoWindow>
  ) : null;
}