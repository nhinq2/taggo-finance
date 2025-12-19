import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { financeApi, todosApi } from '../services/api';
import { useAppContext } from '../context/AppContext';
import { IInvoice, IInvoiceItem } from '../types/finance';

const InvoiceApp = forwardRef((props, ref) => {
  const { user, app } = useAppContext();
  const [invoices, setInvoices] = useState<IInvoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState<Array<{ id: string; name: string; description?: string }>>([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    customerName: '',
    date: new Date().toISOString().split('T')[0],
    dueDate: '',
    projectId: '',
    items: [{ name: '', quantity: 1, price: '' }] as Array<{ name: string; quantity: number; price: string | number }>,
    createReceipt: false,
    receiptAmount: '',
    receiptPaymentMethod: 'bank_transfer' as 'cash' | 'bank_transfer' | 'credit_card' | 'check' | 'other',
    receiptDescription: ''
  });

  useEffect(() => {
    if (user?.appId) {
      loadData();
      loadProjects();
    }
  }, [user?.appId]);

  const loadProjects = async () => {
    if (!user?._id) return;
    try {
      // Get task lists for the current user
      const taskLists = await todosApi.getLists({ 
        //owner: user._id,
        appId: user.appId,
        limit: 100 
      });
      const projectList = taskLists.map((list: any) => ({
        id: list._id || list.id,
        name: list.name,
        description: list.description || ''
      }));
      setProjects(projectList);
    } catch (error) {
      console.error('Error loading projects:', error);
      // Keep empty array on error
      setProjects([]);
    }
  };

  const loadData = async () => {
    if (!user?.appId) return;
    setLoading(true);
    try {
      const data = await financeApi.getInvoices({ appId: user.appId });
      setInvoices(data);
    } catch (error) {
      console.error('Error loading invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = () => {
    setShowModal(true);
    setFormData({
      customerName: '',
      date: new Date().toISOString().split('T')[0],
      dueDate: '',
      projectId: '',
      items: [{ name: '', quantity: 1, price: '' }],
      createReceipt: false,
      receiptAmount: '',
      receiptPaymentMethod: 'bank_transfer',
      receiptDescription: ''
    });
  };

  useImperativeHandle(ref, () => ({
    openModal
  }));

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { name: '', quantity: 1, price: '' }]
    });
  };

  const updateItem = (index: number, field: 'name' | 'quantity' | 'price', value: string | number) => {
    const newItems = [...formData.items];
    if (field === 'quantity') {
      newItems[index][field] = Number(value) || 1;
    } else {
      newItems[index][field] = value as string;
    }
    setFormData({ ...formData, items: newItems });
  };

  const calculateTotal = () => {
    return formData.items.reduce((sum, item) => {
      return sum + (Number(item.quantity) * Number(item.price || 0));
    }, 0);
  };

  const calculateSubtotal = () => {
    return formData.items.reduce((sum, item) => {
      return sum + (Number(item.quantity) * Number(item.price || 0));
    }, 0);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user?.appId || !user?._id) {
      console.error('User or appId not available');
      return;
    }

    const subtotal = calculateSubtotal();
    const total = subtotal;
    
    // Convert items to API format
    const items: IInvoiceItem[] = formData.items
      .filter(item => item.name && item.price)
      .map(item => ({
        name: item.name,
        quantity: Number(item.quantity),
        price: Number(item.price),
        amount: Number(item.quantity) * Number(item.price)
      }));

    try {
      const newInvoice = await financeApi.createInvoice({
        appId: user.appId,
        customerName: formData.customerName,
        items,
        subtotal,
        amount: total,
        date: formData.date,
        dueDate: formData.dueDate,
        projectId: formData.projectId || undefined,
      });
      
      setInvoices([...invoices, newInvoice]);
      
      // Create receipt if toggle is enabled
      if (formData.createReceipt && formData.receiptAmount && Number(formData.receiptAmount) > 0) {
        const receiptAmount = Number(formData.receiptAmount);
        const invoiceTotal = total;
        
        // Validate receipt amount doesn't exceed invoice total
        if (receiptAmount > invoiceTotal) {
          alert(`Số tiền thanh toán (${receiptAmount.toLocaleString('vi-VN')}đ) không được vượt quá tổng tiền hóa đơn (${invoiceTotal.toLocaleString('vi-VN')}đ)`);
          return;
        }
        
        try {
          const invoiceId = newInvoice._id || newInvoice.id;
          await financeApi.createReceipt({
            appId: user.appId,
            invoiceId: invoiceId || '',
            amount: receiptAmount,
            paymentMethod: formData.receiptPaymentMethod,
            date: formData.date,
            description: formData.receiptDescription || `Thanh toán cho hóa đơn ${newInvoice.invoiceNumber || ''}`
          });
          
          // Reload invoices to get updated paid/remaining amounts
          const updatedInvoices = await financeApi.getInvoices({ appId: user.appId });
          setInvoices(updatedInvoices);
        } catch (receiptError) {
          console.error('Error creating receipt:', receiptError);
          alert('Hóa đơn đã được tạo nhưng có lỗi khi tạo phiếu thu. Vui lòng tạo phiếu thu thủ công.');
        }
      }
      
      setShowModal(false);
      // Reset form
      setFormData({
        customerName: '',
        date: new Date().toISOString().split('T')[0],
        dueDate: '',
        projectId: '',
        items: [{ name: '', quantity: 1, price: '' }],
        createReceipt: false,
        receiptAmount: '',
        receiptPaymentMethod: 'bank_transfer',
        receiptDescription: ''
      });
    } catch (error) {
      console.error('Error creating invoice:', error);
      alert('Có lỗi xảy ra khi tạo hóa đơn. Vui lòng thử lại.');
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'partial': return 'bg-yellow-100 text-yellow-800';
      case 'pending': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch(status) {
      case 'paid': return 'Đã thanh toán';
      case 'partial': return 'Thanh toán 1 phần';
      case 'pending': return 'Chưa thanh toán';
      default: return status;
    }
  };

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Khách hàng</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Ngày tạo</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Hạn thanh toán</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Tổng tiền</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Đã thu</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Còn nợ</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  Đang tải...
                </td>
              </tr>
            ) : invoices.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  Chưa có hóa đơn nào
                </td>
              </tr>
            ) : (
              invoices.map(invoice => {
                const invoiceId = invoice._id || invoice.id;
                const invoiceDate = typeof invoice.date === 'string' ? invoice.date : invoice.date?.toISOString().split('T')[0] || '';
                const dueDate = typeof invoice.dueDate === 'string' ? invoice.dueDate : invoice.dueDate?.toISOString().split('T')[0] || '';
                return (
                  <tr key={invoiceId} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{invoice.customerName}</td>
                    <td className="px-4 py-3 text-sm">{invoiceDate}</td>
                    <td className="px-4 py-3 text-sm">{dueDate}</td>
                    <td className="px-4 py-3 text-sm text-right">{invoice.amount?.toLocaleString('vi-VN')}đ</td>
                    <td className="px-4 py-3 text-sm text-right text-green-600">{invoice.paid?.toLocaleString('vi-VN')}đ</td>
                    <td className="px-4 py-3 text-sm text-right text-red-600">{invoice.remaining?.toLocaleString('vi-VN')}đ</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                        {getStatusText(invoice.status)}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold">Tạo hóa đơn mới</h3>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Tên khách hàng</label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) => setFormData({...formData, customerName: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ngày tạo</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Hạn thanh toán</label>
                  <input
                    type="date"
                    required
                    value={formData.dueDate}
                    onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Dự án</label>
                <select
                  value={formData.projectId}
                  onChange={(e) => setFormData({...formData, projectId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">-- Không liên kết dự án --</option>
                  {projects.map(project => (
                    <option key={project.id} value={project.id}>{project.name}</option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-gray-700">Sản phẩm / Dịch vụ</label>
                  <button
                    type="button"
                    onClick={addItem}
                    className="text-blue-600 text-sm hover:text-blue-700"
                  >
                    + Thêm dòng
                  </button>
                </div>
                {formData.items.map((item, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2 mb-2">
                    <input
                      type="text"
                      placeholder="Tên"
                      value={item.name}
                      onChange={(e) => updateItem(index, 'name', e.target.value)}
                      className="col-span-6 px-3 py-2 border border-gray-300 rounded-lg"
                    />
                    <input
                      type="number"
                      placeholder="SL"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                      className="col-span-2 px-3 py-2 border border-gray-300 rounded-lg"
                    />
                    <input
                      type="number"
                      placeholder="Đơn giá"
                      value={item.price}
                      onChange={(e) => updateItem(index, 'price', e.target.value)}
                      className="col-span-4 px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                ))}
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Tổng cộng:</span>
                    <span className="text-xl font-bold text-blue-600">
                      {calculateTotal()?.toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                </div>
              </div>

              {/* Receipt Creation Toggle */}
              <div className="mb-4 pt-4 border-t border-gray-200">
                <div className="flex items-center mb-4">
                  <input
                    type="checkbox"
                    id="createReceipt"
                    checked={formData.createReceipt}
                    onChange={(e) => setFormData({...formData, createReceipt: e.target.checked})}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="createReceipt" className="ml-2 text-sm font-medium text-gray-700">
                    Tạo phiếu thu ngay sau khi tạo hóa đơn
                  </label>
                </div>

                {formData.createReceipt && (
                  <div className="ml-6 space-y-4 bg-gray-50 p-4 rounded-lg">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Số tiền thanh toán</label>
                      <input
                        type="number"
                        value={formData.receiptAmount}
                        onChange={(e) => {
                          const value = e.target.value;
                          const invoiceTotal = calculateTotal();
                          const numValue = Number(value);
                          // Only allow values between 0 and invoice total
                          if (value === '' || (numValue >= 0 && numValue <= invoiceTotal)) {
                            setFormData({...formData, receiptAmount: value});
                          }
                        }}
                        max={calculateTotal()}
                        min={0}
                        step="1000"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Nhập số tiền"
                      />
                      {formData.receiptAmount && (
                        <div className="mt-1">
                          <span className="text-sm text-gray-500">
                            {Number(formData.receiptAmount)?.toLocaleString('vi-VN')}đ
                          </span>
                          {Number(formData.receiptAmount) > calculateTotal() && (
                            <span className="text-sm text-red-600 ml-2">
                              (Vượt quá tổng tiền hóa đơn: {calculateTotal()?.toLocaleString('vi-VN')}đ)
                            </span>
                          )}
                        </div>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        Tối đa: {calculateTotal()?.toLocaleString('vi-VN')}đ
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phương thức thanh toán</label>
                      <select
                        value={formData.receiptPaymentMethod}
                        onChange={(e) => setFormData({...formData, receiptPaymentMethod: e.target.value as any})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="cash">Tiền mặt</option>
                        <option value="bank_transfer">Chuyển khoản</option>
                        <option value="credit_card">Thẻ tín dụng</option>
                        <option value="check">Séc</option>
                        <option value="other">Khác</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Ghi chú (tùy chọn)</label>
                      <textarea
                        value={formData.receiptDescription}
                        onChange={(e) => setFormData({...formData, receiptDescription: e.target.value})}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Ghi chú cho phiếu thu..."
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Lưu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
});

InvoiceApp.displayName = 'InvoiceApp';

export default InvoiceApp;
