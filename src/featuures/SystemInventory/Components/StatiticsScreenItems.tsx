import React, { useState } from "react";
import AgeStatics from "./AgeStatics";
import ExpiringSoonStatics from "./ExpiringSoonStatics";
import ItemsWithLockStatics from "./ItemsWithLockStatics";
import QuantityTypeItens from "./QuantityTypeItems";
import { useAuth } from "@/context/authContext";

interface StatiticsScreemItemsProps {
  idHeadquartersSelected?: number;
}

const StatiticsScreemItems: React.FC<StatiticsScreemItemsProps> = ({
  idHeadquartersSelected 
}) => {

  const { rol } = useAuth();

  const SECTIONS = [
    { id: 1, name: "Computadoras" },
    // { id: 2, name: "Dispositivos Red" },
    { id: 3, name: "Inventario General" },
    { id: 4, name: "Televisores"},
    { id: 5, name: "Celulares"}
  ];

  const [activeSection, setActiveSection] = useState(1);

  return (
    <div className="flex min-w-0 flex-col w-full overflow-hidden rounded-lg bg-gray-50 dark:bg-gray-900">
      {/* Tabs Header */}
      <div className="sticky top-0 z-30 flex w-full overflow-x-auto rounded-t-lg bg-white shadow-md dark:bg-gray-800">
        <div className="flex w-max min-w-full place-self-center">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              className={`flex-none px-4 py-3 text-sm font-medium transition-all duration-200 whitespace-nowrap text-center sm:px-6 sm:py-4 sm:text-base ${
                activeSection === s.id
                  ? "text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 dark:text-indigo-400 dark:border-indigo-400"
                  : "text-gray-500 hover:text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-700"
              }`}
              onClick={() => setActiveSection(s.id)}
              role="tab"
              aria-selected={activeSection === s.id}
              aria-controls={`panel-${s.id}`}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs Content */}
      <div className="min-w-0 p-2 bg-white rounded-b-lg shadow-md sm:p-4 dark:bg-gray-800">
        <div
          role="tabpanel"
          id={`panel-${activeSection}`}
          className="transition-opacity duration-300"
        >
          {activeSection === 1 && [1].includes(Number(rol)) ? (
            <div className="grid min-w-0 grid-cols-1 gap-4 2xl:grid-cols-2">
              <QuantityTypeItens typeItem="equipments" idHeadquartersSelected={idHeadquartersSelected} />
              <ExpiringSoonStatics typeItem="equipments" idHeadquartersSelected={idHeadquartersSelected} />
              <AgeStatics typeItem="equipments"  idHeadquartersSelected={idHeadquartersSelected} />
              <ItemsWithLockStatics typeItem="equipments" idHeadquartersSelected={idHeadquartersSelected} />
              {/* <QuantityItemsStatics typeItem="equipos"  idHeadquartersSelected={idHeadquartersSelected} /> */}
            </div>
          ) : activeSection === 3 && [1,6].includes(Number(rol)) ? (
            <div className="grid min-w-0 grid-cols-1 gap-4 2xl:grid-cols-2">
              <ExpiringSoonStatics typeItem="general/inventory" idHeadquartersSelected={idHeadquartersSelected} />
              <AgeStatics typeItem="general/inventory" idHeadquartersSelected={idHeadquartersSelected}  />
              {/* <QuantityItemsStatics typeItem="inventario/general" idHeadquartersSelected={idHeadquartersSelected}  /> */}
            </div>
          ) : activeSection === 4 && [1].includes(Number(rol)) ? (
            <div className="grid min-w-0 grid-cols-1 gap-4 2xl:grid-cols-2">
              {/* <QuantityItemsStatics typeItem="inventario/televisores" idHeadquartersSelected={idHeadquartersSelected}  /> */}
              <AgeStatics typeItem="tv/inventory" idHeadquartersSelected={idHeadquartersSelected}  />
              <ExpiringSoonStatics typeItem="tv/inventory" idHeadquartersSelected={idHeadquartersSelected} />
            </div>
          ): activeSection === 5 && [1].includes(Number(rol)) ? (
            <div className="grid min-w-0 grid-cols-1 gap-4 2xl:grid-cols-2">
              {/* <QuantityItemsStatics typeItem="inventario/celulares" idHeadquartersSelected={idHeadquartersSelected} /> */}
              <AgeStatics typeItem="phones/inventory" idHeadquartersSelected={idHeadquartersSelected}  />
              <ExpiringSoonStatics typeItem="phones/inventory" idHeadquartersSelected={idHeadquartersSelected} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default StatiticsScreemItems;
