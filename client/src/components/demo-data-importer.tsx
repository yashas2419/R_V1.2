import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Database, Trash2, CheckCircle, AlertTriangle } from 'lucide-react';
import { importDemoData, checkDemoDataExists, clearAllData } from '@/lib/import-demo-data';

export function DemoDataImporter() {
  const [isImporting, setIsImporting] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [existingData, setExistingData] = useState<any>(null);

  const handleCheckData = async () => {
    setIsChecking(true);
    try {
      const data = await checkDemoDataExists();
      setExistingData(data);
    } catch (error) {
      console.error('Error checking data:', error);
    } finally {
      setIsChecking(false);
    }
  };

  const handleImportData = async () => {
    setIsImporting(true);
    setResult(null);
    
    try {
      const importResult = await importDemoData();
      setResult(importResult);
      
      // Refresh existing data count
      if (importResult.success) {
        await handleCheckData();
      }
    } catch (error) {
      setResult({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleClearData = async () => {
    if (!confirm('⚠️ Are you sure you want to clear ALL existing data? This action cannot be undone!')) {
      return;
    }
    
    setIsClearing(true);
    setResult(null);
    
    try {
      const clearResult = await clearAllData();
      setResult(clearResult);
      
      // Refresh existing data count
      if (clearResult.success) {
        await handleCheckData();
      }
    } catch (error) {
      setResult({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    } finally {
      setIsClearing(false);
    }
  };

  // Check data on component mount
  React.useEffect(() => {
    handleCheckData();
  }, []);

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Demo Data Importer
        </CardTitle>
        <CardDescription>
          Import demo data (30 students and 24 teachers) into your SchoolPilot database
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Current Data Status */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-medium">Current Database Status</h3>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleCheckData}
              disabled={isChecking}
            >
              {isChecking ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Refresh'
              )}
            </Button>
          </div>
          
          {existingData && (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Students:</span> {existingData.studentsCount}
              </div>
              <div>
                <span className="font-medium">Teachers:</span> {existingData.teachersCount}
              </div>
            </div>
          )}
        </div>

        {/* Import Demo Data */}
        <div className="space-y-3">
          <h3 className="font-medium">Demo Data Import</h3>
          <p className="text-sm text-gray-600">
            This will import:
          </p>
          <ul className="text-sm text-gray-600 list-disc list-inside ml-4">
            <li>30 Students across 15 grade levels (LKG to Grade 12)</li>
            <li>24 Teachers across 6 categories (Nursery, Montessori, Primary, Higher Primary, High School, PUC)</li>
            <li>Realistic assignments and contact information</li>
          </ul>
          
          <Button 
            onClick={handleImportData} 
            disabled={isImporting}
            className="w-full"
          >
            {isImporting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Importing Demo Data...
              </>
            ) : (
              <>
                <Database className="mr-2 h-4 w-4" />
                Import Demo Data
              </>
            )}
          </Button>
        </div>

        {/* Clear Data (Danger Zone) */}
        <div className="space-y-3 pt-4 border-t">
          <h3 className="font-medium text-red-600">Danger Zone</h3>
          <p className="text-sm text-gray-600">
            Clear all existing students and teachers data. This action cannot be undone.
          </p>
          
          <Button 
            variant="destructive"
            onClick={handleClearData} 
            disabled={isClearing}
            className="w-full"
          >
            {isClearing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Clearing Data...
              </>
            ) : (
              <>
                <Trash2 className="mr-2 h-4 w-4" />
                Clear All Data
              </>
            )}
          </Button>
        </div>

        {/* Result Messages */}
        {result && (
          <Alert className={result.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
            {result.success ? (
              <CheckCircle className="h-4 w-4 text-green-600" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-red-600" />
            )}
            <AlertDescription className={result.success ? 'text-green-800' : 'text-red-800'}>
              {result.success ? (
                <>
                  <strong>Success!</strong> 
                  {result.studentsCount && result.teachersCount ? (
                    ` Imported ${result.studentsCount} students and ${result.teachersCount} teachers.`
                  ) : (
                    ' Operation completed successfully.'
                  )}
                </>
              ) : (
                <>
                  <strong>Error:</strong> {result.error?.message || result.error || 'Unknown error occurred'}
                </>
              )}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
