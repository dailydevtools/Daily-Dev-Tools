import { notFound } from 'next/navigation';

// Gives the static export one page per locale to render the 404 from (out/<locale>/404.html).
export function generateStaticParams() {
    return [{ rest: ['404'] }];
}

export default function CatchAll() {
    notFound();
}
