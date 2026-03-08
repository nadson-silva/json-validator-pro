import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('JSON Validator');
  });

  describe('fixJson', () => {
    it('should fix unquoted keys', () => {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance as any;
      app.jsonInput.set('{ nome: "João" }');
      app.fixJson();
      expect(app.jsonInput()).toBe('{\n  "nome": "João"\n}');
      expect(app.isValid()).toBe(true);
    });

    it('should fix single quotes', () => {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance as any;
      app.jsonInput.set("{ 'idade': 'trinta' }");
      app.fixJson();
      expect(app.jsonInput()).toBe('{\n  "idade": "trinta"\n}');
      expect(app.isValid()).toBe(true);
    });

    it('should fix trailing commas', () => {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance as any;
      app.jsonInput.set('[1, 2, 3,]');
      app.fixJson();
      expect(app.jsonInput()).toBe('[\n  1,\n  2,\n  3\n]');
      expect(app.isValid()).toBe(true);
    });

    it('should remove comments', () => {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance as any;
      app.jsonInput.set('{\n  // um comentário\n  "status": "ativo" /* outro comentário */\n}');
      app.fixJson();
      expect(app.jsonInput()).toBe('{\n  "status": "ativo"\n}');
      expect(app.isValid()).toBe(true);
    });

    it('should parse hexadecimal numbers', () => {
      const fixture = TestBed.createComponent(App);
      const app = fixture.componentInstance as any;
      app.jsonInput.set('{ "cor": 0xFF }');
      app.fixJson();
      expect(app.jsonInput()).toBe('{\n  "cor": 255\n}');
      expect(app.isValid()).toBe(true);
    });
  });
});
