import React, { createContext, useContext, useState } from 'react';
import { initialData } from './education-demo-data.js';
const DemoContext = createContext(null);
export function EducationDemoProvider({ children }) {
  const [data, setData] = useState(initialData);
  const [role, setRole] = useState('teacher');
  return <DemoContext.Provider value={{ data, setData, role, setRole }}>{children}</DemoContext.Provider>;
}
export function useEducationDemo() { return useContext(DemoContext); }
