import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

/**
 * 导出 DOM 元素为 PDF
 * @param elementId - 要导出的 DOM 元素 ID
 * @param filename - 导出的文件名
 */
export const exportToPDF = async (elementId: string, filename: string): Promise<void> => {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error(`Element with id "${elementId}" not found`);
  }

  try {
    // 使用 html2canvas 将 DOM 转换为 canvas
    const canvas = await html2canvas(element, {
      scale: 2, // 提高清晰度
      useCORS: true, // 允许跨域图片
      logging: false, // 关闭日志
      backgroundColor: '#ffffff',
    });

    // 获取 canvas 的尺寸
    const imgWidth = 210; // A4 纸宽度（mm）
    const pageHeight = 297; // A4 纸高度（mm）
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;

    // 创建 PDF
    const pdf = new jsPDF('p', 'mm', 'a4');
    let position = 0;

    // 将 canvas 转换为图片数据
    const imgData = canvas.toDataURL('image/png');

    // 添加第一页
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    // 如果内容超过一页，添加更多页面
    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    // 保存 PDF
    pdf.save(filename);
  } catch (error) {
    console.error('PDF export failed:', error);
    throw new Error('PDF 导出失败');
  }
};
