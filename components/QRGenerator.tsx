"use client"

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Download, Link, LucideIcon, Mail, Phone, Wifi, XIcon } from 'lucide-react';
import type { QRCodeErrorCorrectionLevel } from 'qrcode';
import { toCanvas, toString } from 'qrcode';
import { useCallback, useEffect, useRef, useState } from 'react';

type QuickSample = {
  label: string;
  icon: LucideIcon;
  value: string;
};

export function QRCodeGenerator() {
  const [text, setText] = useState<string>('');
  const [size, setSize] = useState<number>(256);
  const [errorLevel, setErrorLevel] = useState<QRCodeErrorCorrectionLevel>('Q');
  const [format, setFormat] = useState<string>('png');
  const [filename, setFilename] = useState<string>('qrcode');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const generateQR = useCallback(async () => {
    if (!text) return;

    try {
      if (canvasRef.current) {
        await toCanvas(canvasRef.current, text, {
          width: size,
          errorCorrectionLevel: errorLevel,
          margin: 2,
        });
      }
    } catch (err) {
      console.error('Error generating QR code:', err);
    }
  }, [text, size, errorLevel]);

  useEffect(() => {
    generateQR();
  }, [generateQR]);

  const handleDownload = async () => {
    if (!text || !canvasRef.current) return;

    let url: string;
    const downloadFilename = `${filename}.${format}`;

    if (format === 'png' || format === 'jpg') {
      url = canvasRef.current.toDataURL(format === 'png' ? 'image/png' : 'image/jpeg');
    } else if (format === 'svg') {
      const svgString = await toString(text, {
        type: 'svg',
        width: size,
        errorCorrectionLevel: errorLevel,
        margin: 2,
      });
      const blob = new Blob([svgString], { type: 'image/svg+xml' });
      url = URL.createObjectURL(blob);
    } else {
      return;
    }

    const link = document.createElement('a');
    link.href = url;
    link.download = downloadFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (format === 'svg') {
      URL.revokeObjectURL(url);
    }
  };

  const quickSamples: QuickSample[] = [
    { label: 'URL', icon: Link, value: 'https://www.ny-go.org' },
    { label: 'Email', icon: Mail, value: 'mailto:info@ny-go.org' },
    { label: 'Phone', icon: Phone, value: 'tel:+1234567890' },
    { label: 'WiFi', icon: Wifi, value: 'WIFI:T:WPA;S:NetworkName;P:Password;;' },
  ];

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6">
      <div className="order-1 sm:order-2">
        <Card>
          <CardContent>
            <div className="flex flex-col items-center space-y-4">
              {text ? (
                <>
                  <canvas
                    ref={canvasRef}
                    className="border border-slate-200 rounded-lg max-w-full h-auto"
                  />
                  <Button onClick={handleDownload} className="w-full md:w-auto">
                    <Download className="w-4 h-4 mr-2" />
                    Download {format.toUpperCase()}
                  </Button>
                </>
              ) : (
                <div className="text-center py-12 text-slate-400">
                  The generated QR code will show here
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="order-2 sm:order-1 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardContent className="space-y-4 sm:space-y-8">
            <div>
              <Label htmlFor="text">URL or Text</Label>
              <Input
                id="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="https://www.ny-go.org"
                className="mt-1.5"
              />
            </div>

            <div className='hidden sm:inline'>
              <Label className="mb-2 block">Quick Samples</Label>
              <div className="grid grid-cols-2 gap-2">
                {quickSamples.map((sample) => (
                  <Button
                    key={sample.label}
                    variant="outline"
                    size="sm"
                    onClick={() => setText(sample.value)}
                    className="justify-start"
                  >
                    <sample.icon className="w-4 h-4 mr-2" />
                    {sample.label}
                  </Button>
                ))}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setText('')}
                className="w-full mt-2"
              >
                Clear input
                <XIcon />
              </Button>
            </div>

          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4">
            <div>
              <Label>Size: {size}px</Label>
              <Slider
                value={[size]}
                onValueChange={(val) => setSize(val[0])}
                min={128}
                max={512}
                step={32}
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="errorLevel">Error Correction Level</Label>
              <Select value={errorLevel} onValueChange={(value) => setErrorLevel(value as QRCodeErrorCorrectionLevel)}>
                <SelectTrigger id="errorLevel" className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="L">Low (7%)</SelectItem>
                  <SelectItem value="M">Medium (15%)</SelectItem>
                  <SelectItem value="Q">Quartile (25%)</SelectItem>
                  <SelectItem value="H">High (30%)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="format">Download Format</Label>
              <Select value={format} onValueChange={setFormat}>
                <SelectTrigger id="format" className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="png">PNG</SelectItem>
                  <SelectItem value="jpg">JPG</SelectItem>
                  <SelectItem value="svg">SVG</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="filename">Filename</Label>
              <Input
                id="filename"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="mt-1.5"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

};
