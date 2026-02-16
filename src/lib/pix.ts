// src/lib/pix.ts

export class Pix {
  private merchantName: string;
  private merchantCity: string;
  private pixKey: string;
  private info: string;
  private transactionAmount: string;

  constructor(
    pixKey: string,
    description: string,
    merchantName: string,
    merchantCity: string,
    txid: string,
    amount: number
  ) {
    this.pixKey = pixKey;
    this.info = description;
    this.merchantName = merchantName;
    this.merchantCity = merchantCity;
    this.transactionAmount = amount.toFixed(2);
  }

  public getPayload(): string {
    const payload =
      this.getValue("00", "01") + // Payload Format Indicator
      this.getMerchantAccountInformation() + // Merchant Account Information
      this.getValue("52", "0000") + // Merchant Category Code
      this.getValue("53", "986") + // Transaction Currency
      this.getValue("54", this.transactionAmount) + // Transaction Amount
      this.getValue("58", "BR") + // Country Code
      this.getValue("59", this.merchantName) + // Merchant Name
      this.getValue("60", this.merchantCity) + // Merchant City
      this.getAdditionalDataFieldTemplate(); // Additional Data Field Template

    return payload + this.getCRC16(payload);
  }

  private getMerchantAccountInformation(): string {
    const gui = this.getValue("00", "br.gov.bcb.pix");
    const key = this.getValue("01", this.pixKey);
    const description = this.info ? this.getValue("02", this.info) : "";
    return this.getValue("26", gui + key + description);
  }

  private getAdditionalDataFieldTemplate(): string {
    const txid = this.getValue("05", "***"); // TXID (pode ser personalizado)
    return this.getValue("62", txid);
  }

  private getValue(id: string, value: string): string {
    const size = value.length.toString().padStart(2, "0");
    return id + size + value;
  }

  private getCRC16(payload: string): string {
    payload += "6304";
    let polinomio = 0x1021;
    let resultado = 0xffff;

    if (payload.length > 0) {
      for (let offset = 0; offset < payload.length; offset++) {
        resultado ^= payload.charCodeAt(offset) << 8;
        for (let bitwise = 0; bitwise < 8; bitwise++) {
          if ((resultado <<= 1) & 0x10000) resultado ^= polinomio;
          resultado &= 0xffff;
        }
      }
    }
    return "6304" + resultado.toString(16).toUpperCase();
  }
}