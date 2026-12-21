import HeaderPage from '@/components/common/HeaderPage/HeaderPage'
import { DataTable, DataTableContainer, useTableState } from '@/components/common/ReusableTable'
import { Suspense, useEffect } from 'react';
import { useAuth } from '@/context/authContext';
import { ITicketsUser } from '@/featuures/HelpDesk/types/ITickets';
import { FormatDate } from '@/utils/FormatDate';
import { getPriorityColor, getStatusColor } from '@/featuures/Permission/utils/getColorTicketColumn';
import ModalCommetsTicket from '@/featuures/HelpDesk/Components/ModalCommetsTicket';
import LoadingSpinner from '@/components/common/LoadingSpinner/LoadingSpinner';
import ModalServey from '@/featuures/HelpDesk/Components/ModalServey';
import useTicketsStore from '@/featuures/HelpDesk/Store/useTicketsStore';
import { TICKET_FILTER_CONFIG } from '../config/MyTicketsConfig';

const MyTickets = () => {
    const { userTickets, fetchUserTickets, isLoading, error } = useTicketsStore();

    const { user } = useAuth();
    const userId = user?.id;

    useEffect(() => {
        if (userId) {
            fetchUserTickets(userId);
        }
    }, [userId, fetchUserTickets]);

    const SEARCH_FIELDS: (keyof ITicketsUser)[] = ["id", "title", "description", "category", "priority", "status"];

    const tableState = useTableState({
        data: userTickets,
        searchFields: SEARCH_FIELDS,
        initialItemsPerPage: 10,
        filterConfig: TICKET_FILTER_CONFIG,
    });

    const columns = [
        {
            key: "id",
            header: "ID",
            size: "xs" as const,
            accessor: (item: ITicketsUser) => item.id,
        },
        {
            key: "title",
            header: "Titulo",
            size: "md" as const,
            accessor: (item: ITicketsUser) => item.title,
        },
        {
            key: "tipo",
            header: "Tipo",
            size: "sm" as const,
            render: (item: ITicketsUser) => item.type
        },
        {
            key: "description",
            header: "Descripcion",
            size: "lg" as const,
            accessor: (item: ITicketsUser) => item.description,
        },
        {
            key: "status",
            header: "Estado",
            size: "xs" as const,
            render: (item: ITicketsUser) => (
                <span className={getStatusColor(item.status)}>
                    {item.status}
                </span>
            ),
        },
        {
            key: "priority",
            header: "Prioridad",
            size: "sm" as const,
            accessor: (item: ITicketsUser) => (
                <span className={getPriorityColor(item.priority)}>
                    {item.priority}
                </span>
            ),
        },
        {
            key: "category",
            header: "Categoria",
            size: "md" as const,
            accessor: (item: ITicketsUser) => item.category,
        },
        {
            key: "createdAt",
            header: "Creacion",
            size: "sm" as const,
            accessor: (item: ITicketsUser) => FormatDate(item.createdAt),
        },
        {
            key: "updatedAt",
            header: "Actualizacion",
            size: "sm" as const,
            accessor: (item: ITicketsUser) => FormatDate(item.updatedAt),
        },
        {
            key: "comments",
            header: "Comentarios",
            size: "xs" as const,
            render: (item: ITicketsUser) => (
                <Suspense fallback={<LoadingSpinner />}>
                    <ModalCommetsTicket idTicket={item.id} />
                </Suspense>
            )
        },
        {
            key: 'survey',
            header: 'Encuesta',
            size: 'xs' as const,
            render: (item: ITicketsUser) => (
                item.surveyId === null ? (
                    <Suspense fallback={<LoadingSpinner />}>
                        <ModalServey idTicket={item.id} />
                    </Suspense>
                ) : (
                    <span className="text-gray-500">Enviada</span>
                )
            )
        }
    ];

    return (
        <>
            <HeaderPage
                breadcrumb={[
                    { label: 'Inicio', path: '/' },
                    { label: 'Mis Tickets', path: '/mis-tickets' }
                ]}
                title='Mis Tickets'
            />

            <DataTableContainer
                searchValue={tableState.searchQuery}
                onSearchChange={tableState.setSearchQuery}
                itemsPerPage={tableState.itemsPerPage}
                onItemsPerPageChange={tableState.setItemsPerPage}
                currentPage={tableState.currentPage}
                totalPages={tableState.totalPages}
                onPageChange={tableState.paginate}
                filterState={tableState.filterState}
            >
                <DataTable
                    data={tableState.currentData()}
                    columns={columns}
                    getRowKey={(item) => item.id.toString()}
                    loading={isLoading}
                    error={error}
                />
            </DataTableContainer>
        </>
    );
};

export default MyTickets;