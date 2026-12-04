/** The links a course row shows; `videoUrl` comes from the API although the shared `Course` type omits it. */
export interface CourseLinksSource {
  deeplink?: string;
  coursePaid?: string;
  videoUrl?: string;
}

export interface CourseLinksProps {
  course: CourseLinksSource;
  variant?: 'mobile' | 'desktop';
}
