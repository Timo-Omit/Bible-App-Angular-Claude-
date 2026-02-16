import { Component, Input, Output, EventEmitter, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface CardTheme {
  id: string;
  name: string;
  background: string;
  textColor: string;
  accentColor: string;
}

@Component({
  selector: 'app-share-card',
  imports: [CommonModule, FormsModule],
  templateUrl: './share-card.html',
  styleUrl: './share-card.css',
  standalone: true,
})
export class ShareCard implements AfterViewInit {
  @ViewChild('cardCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  @Input() isVisible: boolean = false;
  @Input() verseText: string = '';
  @Input() reference: string = '';

  @Output() closed = new EventEmitter<void>();

  themes: CardTheme[] = [
    {
      id: 'parchment',
      name: 'Parchment',
      background: 'linear-gradient(135deg, #f5f0e6 0%, #e8dcc8 100%)',
      textColor: '#1a1410',
      accentColor: '#cd7f32'
    },
    {
      id: 'midnight',
      name: 'Midnight',
      background: 'linear-gradient(135deg, #1a1f2e 0%, #0d1117 100%)',
      textColor: '#f5f0e6',
      accentColor: '#4a9eff'
    },
    {
      id: 'nature',
      name: 'Nature',
      background: 'linear-gradient(135deg, #2d5016 0%, #1a3a0a 100%)',
      textColor: '#f5f0e6',
      accentColor: '#8bc34a'
    },
    {
      id: 'sunset',
      name: 'Sunset',
      background: 'linear-gradient(135deg, #ff6b6b 0%, #ffa726 100%)',
      textColor: '#ffffff',
      accentColor: '#fff59d'
    },
    {
      id: 'ocean',
      name: 'Ocean',
      background: 'linear-gradient(135deg, #1976d2 0%, #0d47a1 100%)',
      textColor: '#ffffff',
      accentColor: '#81d4fa'
    },
    {
      id: 'royal',
      name: 'Royal',
      background: 'linear-gradient(135deg, #4a148c 0%, #311b92 100%)',
      textColor: '#f5f0e6',
      accentColor: '#ce93d8'
    }
  ];

  selectedTheme: CardTheme = this.themes[0];
  fontSize: number = 24;
  showWatermark: boolean = true;

  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;

  ngAfterViewInit(): void {
    if (this.canvasRef) {
      this.canvas = this.canvasRef.nativeElement;
      const context = this.canvas.getContext('2d');
      if (context) {
        this.ctx = context;
        this.drawCard();
      }
    }
  }

  selectTheme(theme: CardTheme): void {
    this.selectedTheme = theme;
    this.drawCard();
  }

  updateFontSize(size: number): void {
    this.fontSize = size;
    this.drawCard();
  }

  toggleWatermark(): void {
    this.showWatermark = !this.showWatermark;
    this.drawCard();
  }

  drawCard(): void {
    if (!this.ctx) return;

    const width = 1080;
    const height = 1080;

    this.canvas.width = width;
    this.canvas.height = height;

    // Draw background gradient
    const gradient = this.ctx.createLinearGradient(0, 0, width, height);
    if (this.selectedTheme.id === 'parchment') {
      gradient.addColorStop(0, '#f5f0e6');
      gradient.addColorStop(1, '#e8dcc8');
    } else if (this.selectedTheme.id === 'midnight') {
      gradient.addColorStop(0, '#1a1f2e');
      gradient.addColorStop(1, '#0d1117');
    } else if (this.selectedTheme.id === 'nature') {
      gradient.addColorStop(0, '#2d5016');
      gradient.addColorStop(1, '#1a3a0a');
    } else if (this.selectedTheme.id === 'sunset') {
      gradient.addColorStop(0, '#ff6b6b');
      gradient.addColorStop(1, '#ffa726');
    } else if (this.selectedTheme.id === 'ocean') {
      gradient.addColorStop(0, '#1976d2');
      gradient.addColorStop(1, '#0d47a1');
    } else if (this.selectedTheme.id === 'royal') {
      gradient.addColorStop(0, '#4a148c');
      gradient.addColorStop(1, '#311b92');
    }

    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, width, height);

    // Draw decorative border
    this.ctx.strokeStyle = this.selectedTheme.accentColor;
    this.ctx.lineWidth = 8;
    this.ctx.strokeRect(40, 40, width - 80, height - 80);

    // Draw inner border
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(55, 55, width - 110, height - 110);

    // Draw corner decorations
    this.drawCornerDecoration(60, 60);
    this.drawCornerDecoration(width - 60, 60);
    this.drawCornerDecoration(60, height - 60);
    this.drawCornerDecoration(width - 60, height - 60);

    // Draw verse text
    this.ctx.fillStyle = this.selectedTheme.textColor;
    this.ctx.font = `${this.fontSize}px Georgia, serif`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    // Word wrap the text
    const maxWidth = width - 160;
    const lines = this.wrapText(this.verseText, maxWidth);
    const lineHeight = this.fontSize * 1.5;
    const totalTextHeight = lines.length * lineHeight;
    let startY = (height - totalTextHeight) / 2 - 40;

    // Draw opening quote
    this.ctx.font = `bold ${this.fontSize * 2}px Georgia, serif`;
    this.ctx.fillStyle = this.selectedTheme.accentColor;
    this.ctx.fillText('"', width / 2 - maxWidth / 2 + 20, startY - 30);

    // Draw verse text
    this.ctx.font = `italic ${this.fontSize}px Georgia, serif`;
    this.ctx.fillStyle = this.selectedTheme.textColor;

    for (let i = 0; i < lines.length; i++) {
      this.ctx.fillText(lines[i], width / 2, startY + i * lineHeight);
    }

    // Draw closing quote
    this.ctx.font = `bold ${this.fontSize * 2}px Georgia, serif`;
    this.ctx.fillStyle = this.selectedTheme.accentColor;
    const lastLineY = startY + (lines.length - 1) * lineHeight;
    this.ctx.fillText('"', width / 2 + maxWidth / 2 - 20, lastLineY + 30);

    // Draw reference
    this.ctx.font = `bold ${this.fontSize * 0.9}px Cinzel, serif`;
    this.ctx.fillStyle = this.selectedTheme.accentColor;
    this.ctx.fillText(`— ${this.reference}`, width / 2, startY + totalTextHeight + 60);

    // Draw watermark
    if (this.showWatermark) {
      this.ctx.font = '16px Georgia, serif';
      this.ctx.fillStyle = this.selectedTheme.textColor;
      this.ctx.globalAlpha = 0.5;
      this.ctx.fillText('The Sacred Scrolls', width / 2, height - 70);
      this.ctx.globalAlpha = 1;
    }
  }

  private drawCornerDecoration(x: number, y: number): void {
    this.ctx.fillStyle = this.selectedTheme.accentColor;
    this.ctx.beginPath();
    this.ctx.arc(x, y, 8, 0, Math.PI * 2);
    this.ctx.fill();
  }

  private wrapText(text: string, maxWidth: number): string[] {
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine + (currentLine ? ' ' : '') + word;
      const metrics = this.ctx.measureText(testLine);

      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }

    return lines;
  }

  async downloadCard(): Promise<void> {
    const link = document.createElement('a');
    link.download = `${this.reference.replace(/[^a-zA-Z0-9]/g, '-')}.png`;
    link.href = this.canvas.toDataURL('image/png');
    link.click();
  }

  async copyToClipboard(): Promise<void> {
    try {
      const blob = await new Promise<Blob>((resolve) => {
        this.canvas.toBlob((b) => resolve(b!), 'image/png');
      });

      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  }

  close(): void {
    this.closed.emit();
  }
}
