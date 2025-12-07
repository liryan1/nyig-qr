"use client"

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Download, Link, LucideIcon, Mail, Phone, UploadIcon, Wifi, XIcon } from 'lucide-react';
import Image from 'next/image';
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
  const [showLogo, setShowLogo] = useState<boolean>(true);
  const [logoImage, setLogoImage] = useState<string>('/icon.svg');
  const [logoSize, setLogoSize] = useState<number>(0.2);
  const [logoPadding, setLogoPadding] = useState<number>(6);
  const fileInputRef = useRef<HTMLInputElement>(null);


  const generateQR = useCallback(async () => {
    if (!text) return;

    try {
      if (canvasRef.current) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const ratio = window.devicePixelRatio || 1;
        const canvasSize = size * ratio;
        canvas.width = canvasSize;
        canvas.height = canvasSize;
        ctx.scale(ratio, ratio);

        await toCanvas(canvas, text, {
          width: size,
          errorCorrectionLevel: errorLevel,
          margin: 2,
        });

        if (showLogo && logoImage) {
          const logo = new window.Image();
          logo.src = logoImage;
          await new Promise((resolve, reject) => {
            logo.onload = resolve;
            logo.onerror = reject;
          });

          const logoFinalSize = size * logoSize;
          const x = (size - logoFinalSize) / 2;
          const y = (size - logoFinalSize) / 2;

          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(
            x - logoPadding,
            y - logoPadding,
            logoFinalSize + logoPadding * 2,
            logoFinalSize + logoPadding * 2
          );
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(logo, x, y, logoFinalSize, logoFinalSize);
        }
      }
    } catch (err) {
      console.error('Error generating QR code:', err);
    }
  }, [text, size, errorLevel, showLogo, logoImage, logoSize, logoPadding]);

  useEffect(() => {
    generateQR();
  }, [generateQR]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setLogoImage(event.target.result as string);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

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
    <div className='max-w-6xl mx-auto grid md:grid-cols-2 gap-2 md:gap-6'>

      <Card>
        <CardContent className="space-y-4 sm:space-y-6">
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

          <div>
            <Label>Size: {size}px</Label>
            <Slider
              value={[size]}
              onValueChange={(val) => setSize(val[0])}
              min={128}
              max={1024}
              step={128}
              className="mt-2"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Label htmlFor="show-logo">Show Logo</Label>
            <Checkbox id="show-logo" checked={showLogo} onCheckedChange={(checked) => setShowLogo(Boolean(checked))} />
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-2 mt-1.5">
                <Image
                  src={logoImage}
                  alt="Logo preview"
                  className="size-16 md:size-20 rounded border"
                  width={80}
                  height={80}
                />
                <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                  Upload Logo
                  <UploadIcon />
                </Button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleLogoUpload}
                  accept="image/png, image/jpeg, image/svg+xml"
                  className="hidden"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setLogoImage('/icon.svg')}
                >
                  Reset
                </Button>
              </div>
            </div>
            <div>
              <Label>Logo Size: {Math.round(logoSize * 100)}%</Label>
              <Slider
                value={[logoSize]}
                onValueChange={(val) => setLogoSize(val[0])}
                min={0.1}
                max={0.3}
                step={0.01}
                className="mt-2"
              />
            </div>
            <div>
              <Label>Logo Padding: {logoPadding}px</Label>
              <Slider
                value={[logoPadding]}
                onValueChange={(val) => setLogoPadding(val[0])}
                min={0}
                max={12}
                step={2}
                className="mt-2"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col items-center space-y-4">
          <div className="overflow-auto size-80 flex items-center justify-center">
            {text ? (
              <canvas
                ref={canvasRef}
                className="border border-slate-200 rounded-lg"
                style={{
                  width: '300px',
                  height: '300px',
                  imageRendering: 'pixelated'
                }}
              />
            ) : (
              <div className="text-center py-24 text-muted-foreground/60">
                The generated QR code will show here
              </div>
            )}
          </div>
          <Button disabled={!text} onClick={handleDownload} className="w-full md:w-auto">
            <Download className="w-4 h-4 mr-2" />
            Download {format.toUpperCase()}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-6">
          <div>
            <Label htmlFor="filename">Filename</Label>
            <Input
              id="filename"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              className="mt-1.5"
            />
          </div>

          <div className='grid grid-cols-2'>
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
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4">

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
            <Button
              variant="outline"
              size="sm"
              onClick={() => setText('')}
              className="w-full col-span-2"
            >
              Clear input
              <XIcon />
            </Button>
          </div>
        </CardContent>
      </Card>

    </div>
  );

};
