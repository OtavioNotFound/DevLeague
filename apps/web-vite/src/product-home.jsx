import React from 'react';
import { Standard } from './standard-area.jsx';

// Compatibility boundary: home now uses only the Standard data and presentation.
export function ProductHome({ navigate }) {
  return <Standard path="/home" navigate={navigate}/>;
}
