document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Element References ---
    const roiForm = document.getElementById('roi-form');
    const resultsSection = document.getElementById('results-section');
    const roiChartCanvas = document.getElementById('roi-chart').getContext('2d');

    // Input fields
    const programCostInput = document.getElementById('program-cost');
    const numEmployeesInput = document.getElementById('num-employees');
    const avgSalaryInput = document.getElementById('avg-salary');
    const sickDaysReducedInput = document.getElementById('sick-days-reduced');
    const insuranceReductionInput = document.getElementById('insurance-reduction');
    const productivityIncreaseInput = document.getElementById('productivity-increase');

    // Result display elements
    const totalCostResult = document.getElementById('total-cost-result');
    const absenteeismSavingsResult = document.getElementById('absenteeism-savings-result');
    const insuranceSavingsResult = document.getElementById('insurance-savings-result');
    const productivityGainResult = document.getElementById('productivity-gain-result');
    const totalBenefitsResult = document.getElementById('total-benefits-result');
    const netRoiResult = document.getElementById('net-roi-result');
    const roiPercentageResult = document.getElementById('roi-percentage-result');
    const downloadPdfButton = document.getElementById('download-pdf');
    const downloadCsvButton = document.getElementById('download-csv');

    let roiChart; // To hold the chart instance
    let lastCalculatedData = null; // To store the latest results for CSV download

    // --- Event Listener for Form Submission ---
    roiForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Prevent page reload

        // --- 1. Get Input Values ---
        const programCost = parseFloat(programCostInput.value);
        const numEmployees = parseInt(numEmployeesInput.value, 10);
        const avgSalary = parseFloat(avgSalaryInput.value);
        const sickDaysReduced = parseFloat(sickDaysReducedInput.value);
        const insuranceReduction = parseFloat(insuranceReductionInput.value) / 100;
        const productivityIncrease = parseFloat(productivityIncreaseInput.value) / 100;

        // --- 2. Perform ROI Calculations ---
        const totalProgramCost = programCost * numEmployees;

        const avgDailySalary = avgSalary / 260; // Assuming 260 working days/year
        const absenteeismSavings = avgDailySalary * sickDaysReduced * numEmployees;

        const insuranceSavings = avgSalary * insuranceReduction * numEmployees;

        const productivityGain = avgSalary * productivityIncrease * numEmployees;

        const totalBenefits = absenteeismSavings + insuranceSavings + productivityGain;

        const netROI = totalBenefits - totalProgramCost;

        const roiPercentage = (totalProgramCost > 0) ? (netROI / totalProgramCost) * 100 : 0;

        // Store data for CSV export
        lastCalculatedData = {
            inputs: [
                { label: 'Program Cost per Employee ($)', value: programCost },
                { label: 'Number of Employees Participating', value: numEmployees },
                { label: 'Average Annual Employee Salary ($)', value: avgSalary },
                { label: 'Annual Sick Days Reduced per Employee', value: sickDaysReduced },
                { label: 'Health Insurance Premium Reduction (%)', value: insuranceReduction * 100 },
                { label: 'Productivity Increase (%)', value: productivityIncrease * 100 },
            ],
            results: [
                { label: 'Total Program Cost', value: totalProgramCost },
                { label: 'Reduced Absenteeism Savings', value: absenteeismSavings },
                { label: 'Insurance Premium Savings', value: insuranceSavings },
                { label: 'Productivity Gain Value', value: productivityGain },
                { label: 'Total Benefits', value: totalBenefits },
                { label: 'Net ROI Value', value: netROI },
                { label: 'Return on Investment (ROI)', value: `${roiPercentage.toFixed(1)}%` },
            ]
        };

        // --- 3. Display Results ---
        const formatCurrency = (value) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

        totalCostResult.textContent = formatCurrency(totalProgramCost);
        absenteeismSavingsResult.textContent = formatCurrency(absenteeismSavings);
        insuranceSavingsResult.textContent = formatCurrency(insuranceSavings);
        productivityGainResult.textContent = formatCurrency(productivityGain);
        totalBenefitsResult.textContent = formatCurrency(totalBenefits);
        netRoiResult.textContent = formatCurrency(netROI);
        roiPercentageResult.textContent = `${roiPercentage.toFixed(1)}%`;

        resultsSection.style.display = 'block';

        // --- 4. Render/Update Chart.js Chart ---
        if (roiChart) {
            roiChart.destroy(); // Destroy previous chart instance
        }

        roiChart = new Chart(roiChartCanvas, {
            type: 'bar',
            data: {
                labels: ['Total Cost', 'Total Benefits'],
                datasets: [{
                    label: 'ROI Analysis',
                    data: [totalProgramCost, totalBenefits],
                    backgroundColor: [
                        'rgba(255, 99, 132, 0.6)',
                        'rgba(75, 192, 192, 0.6)'
                    ],
                    borderColor: [
                        'rgba(255, 99, 132, 1)',
                        'rgba(75, 192, 192, 1)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
                        }
                    }
                },
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    title: {
                        display: true,
                        text: 'Cost vs. Benefits'
                    }
                }
            }
        });
    });

    // --- Event Listener for PDF Download ---
    downloadPdfButton.addEventListener('click', () => {
        const { jsPDF } = window.jspdf;
        const pdfExport = document.getElementById('results-section');

        html2canvas(pdfExport, { scale: 2 }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'pt',
                format: 'a4'
            });

            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save('wellness-roi-results.pdf');
        });
    });

    // --- Event Listener for CSV Download ---
    downloadCsvButton.addEventListener('click', () => {
        if (!lastCalculatedData) {
            alert('Please calculate the ROI first.');
            return;
        }

        let csvContent = 'data:text/csv;charset=utf-8,';
        csvContent += 'Category,Metric,Value\r\n';

        lastCalculatedData.inputs.forEach(item => {
            const value = typeof item.value === 'string' ? `"${item.value}"` : item.value;
            csvContent += `Input,"${item.label}",${value}\r\n`;
        });

        lastCalculatedData.results.forEach(item => {
            const value = typeof item.value === 'string' ? `"${item.value}"` : item.value.toFixed(2);
            csvContent += `Result,"${item.label}",${value}\r\n`;
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', 'wellness-roi-data.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });
});
