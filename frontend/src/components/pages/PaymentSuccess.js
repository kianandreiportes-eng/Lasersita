import React from 'react';

const PaymentSuccess = ({ bookingData, onBackToDashboard }) => {
  const downloadReceipt = () => {
    const receiptText = `
      RESIBO NG BOOKING

      Pangalan: ${bookingData.guestName}
      Email: ${bookingData.guestEmail}
      Room: ${bookingData.roomName}
      Check-in: ${bookingData.checkInDate}
      Check-out: ${bookingData.checkOutDate}
      Guests: ${bookingData.numberOfGuests}
      Total: ₱${parseFloat(bookingData.totalPrice).toFixed(2)}
      Status: PAID
    `;

    const blob = new Blob([receiptText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'booking_receipt.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="payment-success-container" style={{ padding: '20px' }}>
      <h2>🎉 Tagumpay ang Bayad!</h2>
      <p>Salamat sa iyong booking, {bookingData.guestName}!</p>
      <p>Ang iyong booking ay kumpirmado.</p>

      <button onClick={onBackToDashboard} style={{ marginTop: '20px' }}>
        ← Bumalik sa Home
      </button>
      <button onClick={downloadReceipt} style={{ marginLeft: '10px' }}>
        ⬇ I-download ang Resibo
      </button>
    </div>
  );
};

export default PaymentSuccess;
