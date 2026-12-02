import type { CoursesTableProps } from './types';

/** Enrollments and full payments per course in the selected period. */
export const CoursesTable = ({ courses, isLoading }: CoursesTableProps) => (
  <section aria-labelledby="course-heading" className="min-w-0 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm xl:col-span-2">
    <div className="border-b border-slate-100 p-5 sm:p-6">
      <h2 id="course-heading" className="text-lg font-bold text-slate-900">Inscripciones por curso</h2>
      <p className="mt-1 text-sm text-slate-500">Inscripciones creadas y pagos completos en el período seleccionado.</p>
    </div>
    <div className="relative overflow-x-auto">
      <table role="table" className="stacked-table w-full text-left md:min-w-[560px]">
        <thead role="rowgroup">
          <tr role="row" className="bg-slate-50">
            <th role="columnheader" scope="col" className="px-5 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">Curso</th>
            <th role="columnheader" scope="col" className="px-5 py-3 text-right text-xs font-bold uppercase tracking-wide text-slate-500">Inscripciones</th>
            <th role="columnheader" scope="col" className="px-5 py-3 text-right text-xs font-bold uppercase tracking-wide text-slate-500">Pagos completos</th>
            <th role="columnheader" scope="col" className="px-5 py-3 text-right text-xs font-bold uppercase tracking-wide text-slate-500">Tasa de pago</th>
          </tr>
        </thead>
        <tbody role="rowgroup" className="divide-y divide-slate-100">
          {courses.map((course) => {
            const coursePaidRate = course.totalInscribed > 0
              ? (course.paidInscribed / course.totalInscribed) * 100
              : 0;

            return (
              <tr role="row" key={course._id}>
                <td role="cell" data-label="Curso" className="px-5 py-4 text-sm font-semibold text-slate-800 [overflow-wrap:anywhere]">{course.courseTitle}</td>
                <td role="cell" data-label="Inscripciones" className="px-5 py-4 text-right text-sm text-slate-600">{course.totalInscribed.toLocaleString('es-AR')}</td>
                <td role="cell" data-label="Pagos completos" className="px-5 py-4 text-right text-sm text-emerald-700">{course.paidInscribed.toLocaleString('es-AR')}</td>
                <td role="cell" data-label="Tasa de pago" className="px-5 py-4 text-right text-sm text-slate-600">{coursePaidRate.toFixed(1)}%</td>
              </tr>
            );
          })}
          {!isLoading && courses.length === 0 && (
            <tr role="row"><td role="cell" colSpan={4} className="px-5 py-10 text-center text-sm text-slate-400">No hay inscripciones para este período.</td></tr>
          )}
          {isLoading && (
            <tr role="row"><td role="cell" colSpan={4} className="px-5 py-10 text-center text-sm text-slate-400">Cargando cursos…</td></tr>
          )}
        </tbody>
      </table>
    </div>
  </section>
);
