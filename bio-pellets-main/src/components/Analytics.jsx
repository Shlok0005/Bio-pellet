import React from "react";
import { Link } from "react-router-dom";
import { FaChartLine, FaLeaf, FaMoneyBillWave, FaMapMarkedAlt } from "react-icons/fa";

const AnalyticsHeader = () => (
  <div className="text-center mb-10">
    <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-teal-400">
      Bio-Pellet Analytics Dashboard
    </h1>
    <p className="mt-4 text-gray-400 max-w-2xl mx-auto">
      Monitor supply chain metrics, production rates, and environmental impact in real-time.
    </p>
  </div>
);

const StatCard = ({ icon, title, value, change }) => (
  <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
    <div className="flex items-center justify-between">
      <div className="text-3xl text-green-500 bg-green-100 dark:bg-green-900/30 p-4 rounded-xl">
        {icon}
      </div>
      <div className="text-right">
        <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">{title}</h3>
        <p className="text-3xl font-bold text-gray-800 dark:text-white mt-1">{value}</p>
        <p className="text-sm text-green-500 mt-2 font-medium">+{change}% from last month</p>
      </div>
    </div>
  </div>
);

const Analytics = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="max-w-7xl mx-auto">
        <AnalyticsHeader />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12" data-aos="fade-up">
          <StatCard icon={<FaLeaf />} title="Biomass Processed" value="2,450t" change="12.5" />
          <StatCard icon={<FaChartLine />} title="Pellets Produced" value="1,840t" change="8.2" />
          <StatCard icon={<FaMoneyBillWave />} title="Revenue Gen. (₹)" value="4.2M" change="15.3" />
          <StatCard icon={<FaMapMarkedAlt />} title="Active Regions" value="14" change="3.0" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700" data-aos="fade-right">
            <h3 className="text-xl font-bold mb-4 dark:text-white">Production vs Demand</h3>
            <div className="h-64 flex items-end space-x-2 w-full mt-4">
              {/* Dummy Chart bars representing months */}
              {[40, 60, 45, 80, 65, 90, 75, 100, 85, 95, 110, 120].map((height, i) => (
                <div key={i} className="flex-1 flex flex-col justify-end group">
                  <div 
                    className="w-full bg-gradient-to-t from-green-500 to-teal-400 rounded-t-sm opacity-80 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ height: `${height}%` }}
                  ></div>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-2 font-medium">
              <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700" data-aos="fade-left">
            <h3 className="text-xl font-bold mb-4 dark:text-white">Regional Performance</h3>
            <div className="space-y-4">
              {['Punjab', 'Haryana', 'Uttar Pradesh', 'Maharashtra'].map((region, i) => (
                <div key={i}>
                  <div className="flex justify-between text-sm mb-1 dark:text-gray-300 font-medium">
                    <span>{region}</span>
                    <span>{90 - i * 15}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                    <div className="bg-gradient-to-r from-green-400 to-teal-500 h-2.5 rounded-full" style={{ width: `${90 - i * 15}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
