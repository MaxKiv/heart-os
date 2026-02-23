import { useState, useCallback, useEffect } from 'react';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { ChevronLeft, ChevronRight, Heart, Activity } from 'lucide-react';
import { Button } from './ui/button';

interface LoopControlParams {
  enable: boolean;
  systemic_mmHg_s_per_L: number;
  pulmonary_mmHg_s_per_L: number;
  systemic_afterload_compliance_L_per_mmHg: number;
  pulmonary_afterload_compliance_L_per_mmHg: number;
}

interface HeartControlParams {
  enable: boolean;
  heart_rate: number;
  pressure: number;
  systole_ratio: number;
}

export default function HeartLoopControls() {
  // Sidebar state
  const [isOpen, setIsOpen] = useState(false);

  // State for loop control parameters
  const [loopParams, setLoopParams] = useState<LoopControlParams>({
    enable: false,
    systemic_mmHg_s_per_L: 120.0,
    pulmonary_mmHg_s_per_L: 20.0,
    systemic_afterload_compliance_L_per_mmHg: 0.0015,
    pulmonary_afterload_compliance_L_per_mmHg: 0.0040,
  });

  // State for heart control parameters
  const [heartParams, setHeartParams] = useState<HeartControlParams>({
    enable: false,
    heart_rate: 60.0,
    pressure: 100.0,
    systole_ratio: 3.0/7.0,
  });

  // API base URL
  const SERVER_URL = import.meta.env.VITE_SERVER_URL;

  // Send loop control parameters
  const updateLoopControl = useCallback(async (params: LoopControlParams) => {
    try {
      const response = await fetch(`${SERVER_URL}/control/loop`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      
      if (!response.ok) throw new Error('Failed to update loop parameters');
    } catch (error) {
      console.error('Error updating loop control:', error);
    }
  }, []);

  // Send heart control parameters
  const updateHeartControl = useCallback(async (params: HeartControlParams) => {
    try {
      const response = await fetch(`${SERVER_URL}/control/heart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      
      if (!response.ok) throw new Error('Failed to update heart parameters');
    } catch (error) {
      console.error('Error updating heart control:', error);
    }
  }, []);

  // Auto-update when heart parameters change
  useEffect(() => {
    updateHeartControl(heartParams);
  }, [heartParams, updateHeartControl]);

  // Auto-update when loop parameters change
  useEffect(() => {
    updateLoopControl(loopParams);
  }, [loopParams, updateLoopControl]);

  return (
    <div className="relative">
      {/* Sidebar */}
      <div className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-white shadow-lg transition-transform duration-300 z-40 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`} style={{ width: '320px' }}>
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Controls</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-gray-100 rounded-md"
              title="Close sidebar"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Sidebar Content */}
        <div className="p-4 space-y-6 overflow-y-auto h-full pb-20">
          {/* Heart Controls */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Heart className="h-4 w-4 text-red-600" />
                <h3 className="text-sm font-medium text-red-600 uppercase tracking-wide">Heart</h3>
              </div>
              <Button
                variant={heartParams.enable ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  const updated = { ...heartParams, enable: !heartParams.enable };
                  setHeartParams(updated);
                  updateHeartControl(updated);
                }}
                className={heartParams.enable
                  ? "bg-red-600 hover:bg-red-700 text-white text-xs"
                  : "border-red-600 text-red-600 hover:bg-red-50 text-xs"
                }
              >
                {heartParams.enable ? "Enabled" : "Enable"}
              </Button>
            </div>
            
            {/* Heart Rate */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium text-gray-700">Heart Rate</Label>
                <span className="text-sm font-bold text-red-600">
                  {heartParams.heart_rate.toFixed(0)} BPM
                </span>
              </div>
              <Slider
                min={30}
                max={180}
                step={1}
                value={[heartParams.heart_rate]}
                onValueChange={(value) => 
                  setHeartParams(prev => ({ ...prev, heart_rate: value[0] }))
                }
                className="w-full"
              />
            </div>

            {/* Pressure */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium text-gray-700">Pressure</Label>
                <span className="text-sm font-bold text-red-600">
                  {heartParams.pressure.toFixed(0)} milliBar
                </span>
              </div>
              <Slider
                min={0}
                max={200}
                step={1}
                value={[heartParams.pressure]}
                onValueChange={(value) => 
                  setHeartParams(prev => ({ ...prev, pressure: value[0] }))
                }
                className="w-full"
              />
            </div>

            {/* Phase Ratio */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium text-gray-700">Phase Ratio</Label>
                <span className="text-sm font-bold text-red-600">
                  {heartParams.systole_ratio.toFixed(2)}
                </span>
              </div>
              <Slider
                min={0.1}
                max={0.9}
                step={0.01}
                value={[heartParams.systole_ratio]}
                onValueChange={(value) => 
                  setHeartParams(prev => ({ ...prev, systole_ratio: value[0] }))
                }
                className="w-full"
              />
            </div>
          </div>

          {/* Separator */}
          <div className="h-px bg-gray-200 my-6"></div>

          {/* Circulation Controls */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Activity className="h-4 w-4 text-blue-600" />
                <h3 className="text-sm font-medium text-blue-600 uppercase tracking-wide">Loop</h3>
              </div>
              <Button
                variant={loopParams.enable ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  const updated = { ...loopParams, enable: !loopParams.enable };
                  setLoopParams(updated);
                  updateLoopControl(updated);
                }}
                className={loopParams.enable
                  ? "bg-blue-600 hover:bg-blue-700 text-white text-xs"
                  : "border-blue-600 text-blue-600 hover:bg-blue-50 text-xs"
                }
              >
                {loopParams.enable ? "Enabled" : "Enable"}
              </Button>
            </div>
            
            {/* Systemic Resistance */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium text-gray-700">Systemic Resistance</Label>
                <span className="text-sm font-bold text-blue-600">
                  {loopParams.systemic_mmHg_s_per_L.toFixed(0)} mmHg·s/L
                </span>
              </div>
              <Slider
                min={50}
                max={300}
                step={1}
                value={[loopParams.systemic_mmHg_s_per_L]}
                onValueChange={(value) => 
                  setLoopParams(prev => ({ ...prev, systemic_mmHg_s_per_L: value[0] }))
                }
                className="w-full"
              />
            </div>

            {/* Pulmonary Resistance */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium text-gray-700">Pulmonary Resistance</Label>
                <span className="text-sm font-bold text-blue-600">
                  {loopParams.pulmonary_mmHg_s_per_L.toFixed(0)} mmHg·s/L
                </span>
              </div>
              <Slider
                min={5}
                max={50}
                step={0.5}
                value={[loopParams.pulmonary_mmHg_s_per_L]}
                onValueChange={(value) => 
                  setLoopParams(prev => ({ ...prev, pulmonary_mmHg_s_per_L: value[0] }))
                }
                className="w-full"
              />
            </div>

            {/* Systemic Afterload Compliance */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium text-gray-700">Systemic Afterload Compliance</Label>
                <span className="text-sm font-bold text-blue-600">
                  {(loopParams.systemic_afterload_compliance_L_per_mmHg * 1000).toFixed(1)} mL/mmHg
                </span>
              </div>
              <Slider
                min={0.0005}
                max={0.005}
                step={0.0001}
                value={[loopParams.systemic_afterload_compliance_L_per_mmHg]}
                onValueChange={(value) => 
                  setLoopParams(prev => ({ ...prev, systemic_afterload_compliance_L_per_mmHg: value[0] }))
                }
                className="w-full"
              />
            </div>

            {/* Pulmonary Afterload Compliance */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium text-gray-700">Pulmonary Afterload Compliance</Label>
                <span className="text-sm font-bold text-blue-600">
                  {(loopParams.pulmonary_afterload_compliance_L_per_mmHg * 1000).toFixed(1)} mL/mmHg
                </span>
              </div>
              <Slider
                min={0.001}
                max={0.01}
                step={0.0001}
                value={[loopParams.pulmonary_afterload_compliance_L_per_mmHg]}
                onValueChange={(value) => 
                  setLoopParams(prev => ({ ...prev, pulmonary_afterload_compliance_L_per_mmHg: value[0] }))
                }
                className="w-full"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Edge Tab - shows when sidebar is closed */}
      {!isOpen && (
        <div
          onClick={() => setIsOpen(true)}
          className="fixed left-0 top-1/2 transform -translate-y-1/2 bg-white shadow-lg border border-gray-200 rounded-r-lg cursor-pointer hover:shadow-xl transition-all duration-200 z-50 group"
          style={{ width: '32px', height: '200px' }}
          title="Open Heart Loop Controls"
        >
          <div className="flex items-center justify-center h-full px-1">
            <div className="flex items-center gap-1 transform -rotate-90">
              <span className="text-[11px] font-semibold text-gray-600 group-hover:text-gray-800 text-center leading-tight whitespace-nowrap">
                Heart / Loop Controls
              </span>
              <ChevronRight className="h-4 w-4 text-gray-500 group-hover:text-gray-700 transform rotate-90" />
            </div>
          </div>
        </div>
      )}

      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-25 z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}
