import React, { createContext, useContext, useState, ReactNode } from 'react';

interface TrackingContextType {
  isTrackingMode: boolean;
  setIsTrackingMode: (value: boolean) => void;
}

const TrackingContext = createContext<TrackingContextType | undefined>(undefined);

export const useTracking = () => {
  const context = useContext(TrackingContext);
  if (context === undefined) {
    throw new Error('useTracking must be used within a TrackingProvider');
  }
  return context;
};

interface TrackingProviderProps {
  children: ReactNode;
}

export const TrackingProvider: React.FC<TrackingProviderProps> = ({ children }) => {
  const [isTrackingMode, setIsTrackingMode] = useState(false);

  return (
    <TrackingContext.Provider value={{ isTrackingMode, setIsTrackingMode }}>
      {children}
    </TrackingContext.Provider>
  );
};
