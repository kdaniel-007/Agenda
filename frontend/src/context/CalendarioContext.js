import { useState, createContext } from "react";

export const CalendarioContext = createContext();
export const CalendarioProvider = ({ children }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  return (
    <CalendarioContext.Provider value={{ currentDate, setCurrentDate }}>
      {children}
    </CalendarioContext.Provider>
  );
};
