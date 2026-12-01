import React, { useState, useEffect } from 'react';
import {
  getInscriptions,
  updateInscriptionPaymentStatus,
  getInscriptionsCount,
  exportInscriptions,
} from '@/services/inscriptions/inscriptionService';
import { sendPaymentSuccessEmail, sendCoursePaidEmail } from '@/services/email/emailService';
import toast from 'react-hot-toast';
import InscriptionsListMobile from '@/pages/inscriptions/components/InscriptionsListMobile';
import InscriptionsTableDesktop from '@/pages/inscriptions/components/InscriptionsTableDesktop';
import Pagination from '@/components/shared/Pagination';
import { useDebounce } from '@/hooks/useDebounce';
import { useCourses } from '@/hooks/useCourses';
import type { InscriptionsCount } from '@/services/types';
import type { Inscription } from './components/types';
import type { SortConfig } from './types';
import ConfirmDeleteModal from '@/components/shared/ConfirmDeleteModal';
import ManualInvoiceDialog from './components/ManualInvoiceDialog';
import type { ManualInvoiceTarget } from './components/ManualInvoiceDialog/types';
import { issueManualInvoice } from '@/services/invoices/invoiceService';
import { StatCard, TotalIcon, PaidIcon, PendingIcon, SearchIcon } from '@/components/shared/AdminStatComponents';

const InscriptionsAdminPage: React.FC = () => {
  const [inscriptions, setInscriptions] = useState<Inscription[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);
  const [totalItems, setTotalItems] = useState<number>(0);

  const [searchTerm, setSearchTerm] = useState<string>('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'fechaInscripcion', direction: 'desc' });
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<'all' | 'pending' | 'paid'>('all');
  const [courseFilter, setCourseFilter] = useState<string>('');
  const debouncedCourseFilter = useDebounce(courseFilter, 500);

  const { courses, loading: coursesLoading } = useCourses();
  const [inscriptionStats, setInscriptionStats] = useState<(InscriptionsCount & { searchTotal?: number }) | null>(null);

  const [deleteModal, setDeleteModal] = useState({ isOpen: false, courseId: null as string | null, courseTitle: '' });
  const [manualInvoiceTarget, setManualInvoiceTarget] = useState<ManualInvoiceTarget | null>(null);
  const [manualInvoiceBusy, setManualInvoiceBusy] = useState(false);

  const totalPages = Math.ceil(totalItems / itemsPerPage);
  
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const inscriptionsPromise = getInscriptions({
          page: currentPage,
          limit: itemsPerPage,
          sortBy: sortConfig.key,
          sortOrder: sortConfig.direction,
          search: debouncedSearchTerm,
          paymentStatusFilter,
          courseFilter: debouncedCourseFilter,
          excludeWorkshops: true
        });

        const statsPromise = getInscriptionsCount(true);

        const [inscriptionsData, statsResponse] = await Promise.all([inscriptionsPromise, statsPromise]);
        
        const finalStats = 'data' in statsResponse ? (statsResponse as any).data : statsResponse;

        if (debouncedCourseFilter) {
          finalStats.searchTotal = inscriptionsData.total;
        }

        setInscriptions(inscriptionsData.data as unknown as Inscription[]);
        setTotalItems(inscriptionsData.total);
        setInscriptionStats(finalStats);

      } catch (err: any) {
        setError(err.message || 'Error al cargar las inscripciones.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentPage, itemsPerPage, debouncedSearchTerm, sortConfig, paymentStatusFilter, debouncedCourseFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm, paymentStatusFilter, debouncedCourseFilter]);

  const handlePaymentStatusUpdate = async (inscription: Inscription, newStatus: 'paid' | 'pending') => {
    if (newStatus === 'paid') {
      setManualInvoiceTarget({
        id: inscription._id,
        name: `${inscription.nombre} ${inscription.apellido}`,
        courseTitle: inscription.courseTitle ?? 'Curso',
        amount: Math.max(0.01, (inscription.coursePrice ?? 0) - (inscription.depositAmount ?? 0)),
        mode: 'payment',
      });
      return;
    }
    try {
      setLoading(true);
      await updateInscriptionPaymentStatus(inscription._id, newStatus);

      setInscriptions((current) => current.map((item) => item._id === inscription._id ? { ...item, paymentStatus: newStatus } : item));

      if (inscriptionStats) {
        setInscriptionStats(prevStats => {
          if (!prevStats) return prevStats;
          const newStats = { ...prevStats };
          newStats.paid -= 1;
          newStats.pending += 1;
          return newStats;
        });
      }

      toast.success('Estado actualizado a pendiente');
    } catch (error: any) {
      toast.error('Error al actualizar el estado: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleIssueInvoice = (inscription: Inscription) => {
    setManualInvoiceTarget({
      id: inscription._id,
      name: `${inscription.nombre} ${inscription.apellido}`,
      courseTitle: inscription.courseTitle ?? 'Curso',
      amount: 0,
      mode: 'invoice',
    });
  };

  const handleManualInvoiceConfirm = async (amount: number) => {
    const target = manualInvoiceTarget;
    if (!target) return;
    setManualInvoiceBusy(true);
    try {
      if (target.mode === 'payment') {
        const response = await updateInscriptionPaymentStatus(target.id, 'paid', amount);
        if (!response.transitioned) throw new Error('El pago ya había sido confirmado. Actualizá la lista.');
        const invoice = response.invoice;
        setInscriptions((current) => current.map((item) => item._id === target.id
          ? { ...item, paymentStatus: 'paid', paymentSource: 'manual', depositAmount: (item.depositAmount ?? 0) + amount, invoiceStatus: invoice?.status as Inscription['invoiceStatus'] ?? null }
          : item));
        setInscriptionStats((current) => current ? { ...current, paid: current.paid + 1, pending: current.pending - 1 } : current);
        toast.success('Pago confirmado');
        if (invoice?.kind === 'disabled' || invoice?.kind === 'unavailable') toast.error('La factura no se emitió. Podés emitirla desde Factura cuando ARCA esté disponible.');
        else if (invoice?.kind === 'invalid_total') toast.error('El importe registrado no permite emitir la factura. Revisalo en Inscripciones.');
        else if (invoice?.status === 'pending') toast('Factura pendiente de ARCA; se reintentará automáticamente.');
        else if (invoice?.status === 'failed') toast.error('ARCA rechazó la factura. Revisala en Facturas.');
        else if (invoice?.status === 'authorized' && !invoice.emailed) toast.error('Factura emitida, pero el correo no se envió. Podés reenviarlo en Facturas.');
        const paid = inscriptions.find((item) => item._id === target.id);
        if (paid) {
          try { await sendPaymentSuccessEmail(paid as unknown as Parameters<typeof sendPaymentSuccessEmail>[0]); }
          catch { toast.error('No se pudo enviar el correo de confirmación de pago.'); }
        }
      } else {
        const invoice = await issueManualInvoice(target.id, amount);
        setInscriptions((current) => current.map((item) => item._id === target.id ? { ...item, invoiceStatus: invoice.status } : item));
        if (invoice.status === 'authorized') toast.success(invoice.emailed ? 'Factura emitida y enviada' : 'Factura emitida; revisá el correo en Facturas');
        else toast(invoice.status === 'pending' ? 'Factura pendiente de ARCA' : 'ARCA rechazó la factura; revisala en Facturas');
      }
      setManualInvoiceTarget(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo completar la acción');
    } finally {
      setManualInvoiceBusy(false);
    }
  };

  const handleSendCourseEmail = async (inscription: Inscription) => {
    try {
      setLoading(true);
      await sendCoursePaidEmail(inscription as any);
      toast.success('Correo con el link del curso enviado exitosamente.');
    } catch (error: any) {
      toast.error('Error al enviar el correo del curso: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
    setCurrentPage(1);
  };

  const handleExport = async () => {
    setIsExporting(true);
    await toast.promise(
      exportInscriptions(paymentStatusFilter, debouncedSearchTerm as string, debouncedCourseFilter as string, true),
      {
        loading: 'Exportando inscripciones...',
        success: <b>Archivo descargado con éxito.</b>,
        error: (err: any) => <b>{err.message || "Error al exportar"}</b>,
      }
    );
    setIsExporting(false);
  };
  
  const handleDeleteCourse = async () => {};

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="p-8 bg-white shadow-lg rounded-lg text-center">
          <h2 className="text-2xl font-bold text-red-600">Error</h2>
          <p className="mt-2 text-gray-700">{error}</p>
        </div>
      </div>
    );
  }

  const handlePrevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));
  const handleNextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));
  const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 sm:px-8 py-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Panel de Administrador</h1>
          <p className="text-sm text-gray-500">Resumen general de inscripciones.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          <StatCard
            title="Total Inscripciones"
            value={inscriptionStats?.total ?? '...'}
            icon={<TotalIcon />}
            colorClass="bg-blue-100"
            loading={!inscriptionStats}
          />
          <StatCard
            title="Alumnas Pagadas"
            value={inscriptionStats?.paid ?? '...'}
            icon={<PaidIcon />}
            colorClass="bg-green-100"
            loading={!inscriptionStats}
          />
          <StatCard
            title="Pagos Pendientes"
            value={inscriptionStats?.pending ?? '...'}
            icon={<PendingIcon />}
            colorClass="bg-yellow-100"
            loading={!inscriptionStats}
          />
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg">
          <div className="flex flex-col xl:flex-row justify-between items-center w-full mb-6 gap-4">
            <div className="flex flex-col lg:flex-row gap-4 w-full xl:w-auto">
              <div className="relative w-full lg:w-64 xl:w-80">
                <SearchIcon />
                <input
                  type="text"
                  placeholder="Buscar alumna..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 pr-4 py-2 w-full border border-gray-200 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full lg:w-auto">
                <select
                  value={paymentStatusFilter}
                  onChange={(e) => setPaymentStatusFilter(e.target.value as 'all' | 'pending' | 'paid')}
                  className="px-4 py-2 w-full border border-gray-200 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors text-sm cursor-pointer"
                >
                  <option value="all">Todos los pagos</option>
                  <option value="paid">Pagados</option>
                  <option value="pending">Pendientes</option>
                </select>
                <select
                  value={courseFilter}
                  onChange={(e) => setCourseFilter(e.target.value)}
                  className="px-4 py-2 w-full lg:max-w-[250px] border border-gray-200 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors text-sm cursor-pointer truncate"
                  disabled={coursesLoading}
                >
                  <option value="">Todos los cursos</option>
                  {courses.map((course) => (
                    <option key={course.id || course._id} value={course.title}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="w-full xl:w-auto px-6 py-2 text-center font-semibold text-white bg-green-600 rounded-lg shadow-md hover:bg-green-700 focus:outline-none transition-all duration-200 disabled:bg-gray-400 text-sm"
            >
              {isExporting ? 'Exportando...' : 'Exportar a Excel'}
            </button>
          </div>

          <InscriptionsListMobile
            inscriptions={inscriptions}
            loading={loading}
            handlePaymentStatusUpdate={handlePaymentStatusUpdate}
            handleIssueInvoice={handleIssueInvoice}
            handleSendCourseEmail={handleSendCourseEmail}
            onDepositClick={() => {}}
          />
          <InscriptionsTableDesktop
            inscriptions={inscriptions}
            loading={loading}
            handlePaymentStatusUpdate={handlePaymentStatusUpdate}
            handleIssueInvoice={handleIssueInvoice}
            sortConfig={sortConfig}
            handleSort={handleSort}
            handleSendCourseEmail={handleSendCourseEmail}
            onDepositClick={() => {}}
          />
          {manualInvoiceTarget && <ManualInvoiceDialog key={manualInvoiceTarget.id + manualInvoiceTarget.mode} target={manualInvoiceTarget} busy={manualInvoiceBusy} onClose={() => setManualInvoiceTarget(null)} onConfirm={handleManualInvoiceConfirm} />}

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            handlePrevPage={handlePrevPage}
            handleNextPage={handleNextPage}
            handleItemsPerPageChange={handleItemsPerPageChange}
          />
        </div>
      </div>

      <ConfirmDeleteModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, courseId: null, courseTitle: '' })}
        onConfirm={handleDeleteCourse}
        itemName={deleteModal.courseTitle}
        itemType="la inscripción"
        isDeleting={false}
      />
    </div>
  );
};

export default InscriptionsAdminPage;
