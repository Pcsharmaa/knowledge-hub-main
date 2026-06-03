import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { DollarSign, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { month: 'Jan', earnings: 2400 }, { month: 'Feb', earnings: 3600 }, { month: 'Mar', earnings: 4200 },
  { month: 'Apr', earnings: 3800 }, { month: 'May', earnings: 5100 }, { month: 'Jun', earnings: 6200 },
];

const Earnings = () => (
  <div>
    <h1 className="font-display text-2xl font-bold mb-6">Earnings</h1>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
      <Card>
        <CardContent className="p-5 flex items-center gap-4">
          <DollarSign className="h-8 w-8 text-accent" />
          <div>
            <div className="text-2xl font-display font-bold">$25,300</div>
            <div className="text-sm text-muted-foreground">Total Earnings</div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-5 flex items-center gap-4">
          <TrendingUp className="h-8 w-8 text-success" />
          <div>
            <div className="text-2xl font-display font-bold">$6,200</div>
            <div className="text-sm text-muted-foreground">This Month</div>
          </div>
        </CardContent>
      </Card>
    </div>
    <Card>
      <CardContent className="p-6">
        <CardTitle className="font-display text-lg mb-4">Earnings Over Time</CardTitle>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="earnings" stroke="hsl(38, 92%, 50%)" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  </div>
);

export default Earnings;
