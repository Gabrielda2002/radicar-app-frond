import React from 'react'
import LoadingSpinner from '@/components/common/LoadingSpinner/LoadingSpinner';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { useStoreStatistics } from '../Store/useStoreStatistics';
import { IItemType } from '../strategies/ItemStrategy';

interface ItemsWithLockStaticsProps {
    typeItem: IItemType;
    idHeadquartersSelected?: number;
}

const ItemsWithLockStatics: React.FC<ItemsWithLockStaticsProps> = ({
    typeItem,
    idHeadquartersSelected
}) => {
    const { withLock, isLoading, error, getItemsWithLock } = useStoreStatistics();
    const [isMounted, setIsMounted] = React.useState(false);

    React.useEffect(() => {
        // Asegurar que el DOM esté listo antes de renderizar el gráfico
        const timer = setTimeout(() => setIsMounted(true), 100);
        return () => clearTimeout(timer);
    }, []);
    
    React.useEffect(() => {
        getItemsWithLock(typeItem, idHeadquartersSelected);
    }, [typeItem, idHeadquartersSelected]);

    // Colores para el gráfico circular
    const COLORS = ['#FF8042', '#0088FE']; // Naranja para bloqueados, Azul para desbloqueados
    
    // Preparar datos para el gráfico circular
    const prepareChartData = () => {
        if (!withLock || typeof withLock !== 'object') return [];
        
        // Asumiendo que withLock tiene la estructura { blocked: number, total: number, percentage: number }
        const blocked = withLock.withLock || 0;
        const total = withLock.total || 0;
        const unblocked = total - blocked;
        
        return [
            { name: 'Bloqueados', value: blocked },
            { name: 'Desbloqueados', value: unblocked }
        ];
    };
    
    // Renderizar etiquetas personalizadas en el gráfico
    const renderCustomizedLabel = ({ 
        cx, 
        cy, 
        midAngle, 
        innerRadius, 
        outerRadius, 
        percent, 
    }: {
        cx?: number;
        cy?: number;
        midAngle?: number;
        innerRadius?: number;
        outerRadius?: number;
        percent?: number;
    }) => {
        if (!cx || !cy || midAngle === undefined || !innerRadius || !outerRadius || !percent || percent < 0.05) {
            return null;
        }
        
        const RADIAN = Math.PI / 180;
        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
        const x = cx + radius * Math.cos(-midAngle * RADIAN);
        const y = cy + radius * Math.sin(-midAngle * RADIAN);
        
        return (
            <text 
                x={x} 
                y={y} 
                fill="white" 
                textAnchor="middle" 
                dominantBaseline="central"
                fontWeight="bold"
            >
                {`${(percent * 100).toFixed(0)}%`}
            </text>
        );
    };
    
    const chartData = prepareChartData();
    
    // Obtener el porcentaje para mostrarlo como título
    const getBlockedPercentage = () => {
        if (!withLock || typeof withLock !== 'object') return "0%";
        return `${withLock.percentage ? parseInt(withLock.percentage).toFixed(1) : 0}%`;
    };
    
    return (
        <>
            <div className="flex min-w-0 flex-col gap-4 rounded-lg bg-white p-3 shadow-md dark:bg-gray-800 sm:p-4">
                
                {isLoading ? (
                    <div className="flex justify-center items-center h-64">
                        <LoadingSpinner />
                    </div>
                ) : error ? (
                    <div className="p-4 text-red-500 dark:text-red-400 bg-red-100 dark:bg-red-900/30 rounded-md">
                        {error}
                    </div>
                ) : withLock ? (
                    <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
                        {/* Gráfico circular */}
                        <div className="flex flex-col min-w-0 min-h-80 p-3 bg-gray-50 rounded-lg shadow-sm sm:p-4 dark:bg-gray-700">
                            <h2 className="mb-2 text-lg font-medium text-gray-700 dark:text-gray-300">
                                Distribución de Candado
                            </h2>
                            <div className="flex-1 w-full min-h-60">
                                {isMounted && (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={chartData}
                                                cx="50%"
                                                cy="44%"
                                                labelLine={false}
                                                label={renderCustomizedLabel}
                                                outerRadius="65%"
                                                fill="#8884d8"
                                                dataKey="value"
                                            >
                                                {chartData.map((_, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip 
                                                formatter={(value) => [`${value} ${typeItem === "equipments" ? "equipos" : "ítems"}`, 'Cantidad']} 
                                            />
                                            <Legend
                                                iconSize={10}
                                                wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                )}
                            </div>
                        </div>
                        
                        {/* Tarjetas con información detallada */}
                        <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4">
                            <div className="min-w-0 p-3 bg-orange-50 rounded-lg shadow-sm sm:p-4 dark:bg-orange-900/30">
                                <h3 className="text-sm font-medium text-gray-600 wrap-break-word dark:text-gray-400">Bloqueados</h3>
                                <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{withLock.withLock || 0}</p>
                                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                    {getBlockedPercentage()} del total
                                </p>
                            </div>
                            <div className="min-w-0 p-3 bg-blue-50 rounded-lg shadow-sm sm:p-4 dark:bg-blue-900/30">
                                <h3 className="text-sm font-medium text-gray-600 wrap-break-word dark:text-gray-400">Total</h3>
                                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{withLock.total || 0}</p>
                                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                    {typeItem === "equipments" ? "Equipos" : "Ítems"} registrados
                                </p>
                            </div>
                            <div className="col-span-2 min-w-0 p-3 bg-green-50 rounded-lg shadow-sm sm:p-4 dark:bg-green-900/30">
                                <h3 className="text-sm font-medium text-gray-600 wrap-break-word dark:text-gray-400">Sin Candado</h3>
                                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                                    {(withLock.total || 0) - (withLock.withLock || 0)}
                                </p>
                                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                    {(100 - (parseInt(withLock.percentage) || 0)).toFixed(1)}% del total
                                </p>
                            </div>
                        </div>
                    </div>
                ) : null}
            </div>
        </>
    )
}

export default ItemsWithLockStatics