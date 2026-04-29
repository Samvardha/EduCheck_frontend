import { createContext, useContext, useState } from 'react';

const RecordingContext = createContext();

export function RecordingProvider({ children }) {
  const [isRecordingGlobal, setIsRecordingGlobal] = useState(false);

  return (
    <RecordingContext.Provider value={{ isRecordingGlobal, setIsRecordingGlobal }}>
      {children}
    </RecordingContext.Provider>
  );
}

export function useRecording() {
  const context = useContext(RecordingContext);
  if (context === undefined) {
    throw new Error('useRecording must be used within a RecordingProvider');
  }
  return context;
}
