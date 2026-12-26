import { constructToolMetadata } from '@/app/lib/seo';
import Client from './Client';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
    return constructToolMetadata({ params, toolId: 'curl-converter' });
}

export default function Page() {
    return <Client />;
}
