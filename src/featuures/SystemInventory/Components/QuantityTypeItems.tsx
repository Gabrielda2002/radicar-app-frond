import React, { useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import LoadingSpinner from '@/components/common/LoadingSpinner/LoadingSpinner';
import { IQuantityTypeItems } from '../Models/IQuantityTypeItems';
import { useStoreStatistics } from '../Store/useStoreStatistics';
import { IItemType } from '../strategies/ItemStrategy';

interface QuantityTypeItensProps {
    typeItem: IItemType;
    idHeadquartersSelected?: number;
}

const QuantityTypeItens: React.FC<QuantityTypeItensProps> = ({
    typeItem,
    idHeadquartersSelected
}) => {
    const { quantity, isLoading, error, getQuantityItems } = useStoreStatistics();
    const [isMounted, setIsMounted] = React.useState(false);

    React.useEffect(() => {
        // Asegurar que el DOM esté listo antes de renderizar el gráfico
        const timer = setTimeout(() => setIsMounted(true), 100);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        getQuantityItems(typeItem, idHeadquartersSelected);
    }, [typeItem, idHeadquartersSelected]);

    // Colores para el gráfico circular
    const COLORS = ['#0088FE', '#FF8042', '#00C49F', '#FFBB28'];

    // Preparar datos para el gráfico circular
    const prepareChartData = () => {
        if (!quantity) return [];

        return quantity.map((item: IQuantityTypeItems) => ({
            name: item.typeEquipment,
            value: Number(item.count),
        }));
    };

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
        if (!cx || !cy || midAngle === undefined || !innerRadius || !outerRadius || !percent || percent < 0.05) return null;
        
        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
        const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
        const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);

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

    return (
        <>
            <div className='flex min-w-0 flex-col gap-4 rounded-lg bg-white p-3 shadow-md dark:bg-gray-800 sm:p-4'>
                {isLoading ? (
                    <div className="flex justify-center items-center h-64">
                        <LoadingSpinner />
                    </div>
                ) : error ? (
                    <div className="p-4 text-red-500 dark:text-red-400 bg-red-100 dark:bg-red-900/30 rounded-md">
                        {error}
                    </div>
                ) : quantity ? (
                    <div className='grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2'>
                        {/* Gráfico circular */}
                        <div className='flex flex-col min-w-0 min-h-80 p-3 bg-gray-50 rounded-lg shadow-sm sm:p-4 dark:bg-gray-700'>
                            <h2 className="mb-2 text-lg font-medium text-gray-700 dark:text-gray-300">Distribución de Items</h2>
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
                                            <Tooltip formatter={(value) => [`${value} items`, 'Cantidad']} />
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
                        <div className='grid min-w-0 grid-cols-2 gap-3 sm:gap-4'>
                            {quantity.map((item: IQuantityTypeItems, index: number) => (
                                <div key={index} className='min-w-0 p-3 bg-blue-50 rounded-lg shadow-sm sm:p-4 dark:bg-blue-900/30'>
                                    <h3 className='text-sm font-medium text-gray-600 wrap-break-word dark:text-gray-400'>{item.typeEquipment}</h3>
                                    <p className='text-2xl font-bold text-gray-800 dark:text-gray-200'>{item.count}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : null}
            </div>
        </>
    );
};

export default QuantityTypeItens;
