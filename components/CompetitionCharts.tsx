
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, Text } from 'recharts';
import { ChartDataItem, AdminSettings } from '../types';
import { CHART_COLORS } from '../constants';

interface CompetitionChartsProps {
  gradeData: ChartDataItem[];
  workData: ChartDataItem[];
  subjectSpecificData: ChartDataItem[];
  departmentHeadData: ChartDataItem[];
  onEditPreferences: () => void;
  adminSettings: AdminSettings;
}

const CustomTooltipContent = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const percentage = (payload[0].percent * 100).toFixed(1);
    return (
      <div className="bg-white/80 backdrop-blur-sm p-3 border border-gray-300 rounded-xl shadow-lg text-sm">
        <p className="font-bold text-gray-800 mb-1">{`${data.name}`}</p>
        <p className="text-indigo-600 font-medium">{`희망자 수: ${data.value}명 (${percentage}%)`}</p>
      </div>
    );
  }
  return null;
};

const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name, value }: any) => {
  if (value === 0) return null; // Don't render label for zero value

  const radius = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  
  const percentValue = (percent * 100).toFixed(0);

  if (percent < 0.05) return null; // Too small to show a label

  return (
    <Text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize="0.8rem" fontWeight="bold" style={{textShadow: '0px 1px 2px rgba(0,0,0,0.4)'}} pointerEvents="none">
      {`${percentValue}%`}
    </Text>
  );
};

const ChartDisplay: React.FC<{ 
  title: string; 
  data: ChartDataItem[]; 
  adminSettings?: AdminSettings;
  chartType: 'grade' | 'work' | 'boolean';
}> = ({ title, data, adminSettings, chartType }) => {
  const isEffectivelyEmpty = data.every(item => item.value === 0);
  let displayData = data;
  
  if (chartType !== 'grade' && !isEffectivelyEmpty) {
    displayData = data.filter(item => item.value > 0);
  }
  if (isEffectivelyEmpty) {
    displayData = data;
  }

  const showNoDataMessage = displayData.length === 0 || (isEffectivelyEmpty && chartType !== 'boolean');

  return (
  <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
    <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">{title} (1순위 기준)</h3>
    { !showNoDataMessage ? (
      <ResponsiveContainer width="100%" height={320}>
        <PieChart>
          <Pie
            data={displayData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={renderCustomizedLabel}
            innerRadius="30%"
            outerRadius="85%"
            fill="#8884d8"
            dataKey="value"
            nameKey="name"
            stroke="#fff"
            strokeWidth={2}
          >
            {displayData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltipContent />} animationDuration={200} />
          <Legend 
            iconSize={12}
            wrapperStyle={{fontSize: "0.85rem", lineHeight: "1.75", paddingTop: "20px"}}
            formatter={(value, entry) => {
                 const { color } = entry;
                 const item = displayData.find(d => d.name === value);
                 const count = item ? item.value : 0;
                 let gradeClassInfo = '';
                 if (chartType === 'grade' && adminSettings) {
                    const gradeSetting = adminSettings.gradeClassCounts.find(gc => gc.grade === value);
                    if (gradeSetting) {
                        gradeClassInfo = ` (${gradeSetting.count}반)`;
                    }
                 }
                 return <span style={{ color: color }} className="font-medium">{value}{gradeClassInfo} <span className="font-semibold">({count}명)</span></span>;
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    ) : (
      <div className="flex flex-col items-center justify-center h-[320px]">
        <p className="text-gray-500 text-center text-base p-4">
          해당 항목에 대한 희망자가 없거나, 관리자가 설정한 기준에 맞는 데이터가 없습니다.
        </p>
      </div>
    )}
  </div>
)};


const CompetitionCharts: React.FC<CompetitionChartsProps> = ({
  gradeData,
  workData,
  subjectSpecificData,
  departmentHeadData,
  onEditPreferences,
  adminSettings,
}) => {
  return (
    <div className="space-y-10 p-2 sm:p-4">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-indigo-700 tracking-tight">실시간 경쟁률 현황</h2>
        <button
            onClick={onEditPreferences}
            className="w-full sm:w-auto px-6 py-2.5 bg-amber-500 text-white font-bold text-sm rounded-lg shadow-md hover:bg-amber-600 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 transition-all duration-200 ease-in-out"
        >
            희망 사항 수정하기
        </button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartDisplay title="학년 희망 경쟁률" data={gradeData} adminSettings={adminSettings} chartType="grade" />
        <ChartDisplay title="업무 희망 경쟁률" data={workData} adminSettings={adminSettings} chartType="work" />
        <ChartDisplay title="교과 전담 희망 현황" data={subjectSpecificData} chartType="boolean" />
        <ChartDisplay title="부장 희망 현황" data={departmentHeadData} chartType="boolean" />
      </div>
    </div>
  );
};

export default CompetitionCharts;