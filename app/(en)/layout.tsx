import SiteLayout, { baseMetadata } from '@/components/site-layout';
export const metadata=baseMetadata;
export default function Layout({children}:{children:React.ReactNode}) {return <SiteLayout locale="en">{children}</SiteLayout>;}
