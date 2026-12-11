import { ArrowLeft } from 'lucide-react';
import { ButtonLink } from '../components/ui/Button';
import { Container } from '../components/ui/Container';

export function NotFoundPage() {
  return (
    <section className="py-20 bg-ivory">
      <Container className="max-w-xl text-center space-y-5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">404</p>
        <h1 className="text-3xl sm:text-4xl font-semibold text-charcoal">Page Not Found</h1>
        <p className="text-sm text-charcoal-soft">
          The page you are looking for does not exist or may have moved.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <ButtonLink to="/" variant="primary">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </ButtonLink>
          <ButtonLink to="/properties" variant="outline">
            Browse Properties
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
