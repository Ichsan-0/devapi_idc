import React from "react";
import { createContext } from "react";

export const SekolahContext = createContext();

const SekolahProvider = ({ children, data }) => {
    const [searchKey, setSearchKey] = React.useState("");
    return (
        <SekolahContext.Provider value={{ ...data, searchKey, setSearchKey }}>
            {children}
        </SekolahContext.Provider>
    );
};

export default SekolahProvider;
