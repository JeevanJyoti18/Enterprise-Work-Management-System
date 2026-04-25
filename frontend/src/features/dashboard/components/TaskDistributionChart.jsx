import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#18181b]/95 backdrop-blur-md border border-white/10 p-3 rounded-xl shadow-[0_0_30px_rgba(0,0,0,0.5)]">
        <div className="flex items-center gap-2 text-sm">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: payload[0].payload.color }} />
          <span className="text-white/60">{payload[0].name}:</span>
          <span className="text-white font-bold">{payload[0].value}%</span>
        </div>
      </div>
    );
  }
  return null;
};

const CustomLegend = ({ payload }) => {
  return (
    <ul className="flex flex-col gap-3 mt-4">
      {payload.map((entry, index) => (
        <li key={`item-${index}`} className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-sm border border-white/10" 
              style={{ 
                backgroundColor: `${entry.payload.color}40`, // 40 represents 25% opacity in hex
                boxShadow: `0 0 10px ${entry.payload.color}40`
              }} 
            />
            <span className="text-white/70">{entry.value}</span>
          </div>
          <span className="text-white/90 font-medium">{entry.payload.value}%</span>
        </li>
      ))}
    </ul>
  );
};

const TaskDistributionChart = ({ data = [] }) => {
  return (
    <div className="h-96 w-full p-6 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 flex flex-col">
      <h3 className="text-lg font-semibold text-white/90 tracking-tight mb-4">Task Distribution</h3>
      
      <div className="flex-1 w-full relative -mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.color} 
                  style={{ filter: `drop-shadow(0 0 8px ${entry.color}80)` }}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} cursor={false} />
            <Legend content={<CustomLegend />} verticalAlign="bottom" />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TaskDistributionChart;
