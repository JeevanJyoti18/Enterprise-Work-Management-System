import { render, screen } from '@testing-library/react';
import MetricCard from './MetricCard';
import { CheckCircle2 } from 'lucide-react';

describe('MetricCard Component', () => {
  it('renders correctly with given props', () => {
    render(<MetricCard title="Completed" value="10" trend="+2" icon={CheckCircle2} color="emerald" />);
    
    expect(screen.getByText('Completed')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('+2')).toBeInTheDocument();
  });
});
