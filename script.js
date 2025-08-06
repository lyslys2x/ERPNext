// Navigation between sections
function showSection(section) {
    document.getElementById('process-section').style.display = section === 'process' ? '' : 'none';
    document.getElementById('view-section').style.display = section === 'view' ? '' : 'none';
}

// Line items functionality
let lineItemCounter = 1;

function addLineItem() {
    // Lock the current line item (make it read-only)
    const currentItem = document.querySelector(`[data-item-id="${lineItemCounter}"]`);
    if (currentItem) {
        const inputs = currentItem.querySelectorAll('input');
        inputs.forEach(input => {
            input.readOnly = true;
            input.style.backgroundColor = '#f8f9fa';
            input.style.color = '#6c757d';
        });
        
        // Disable the remove button for locked items
        const removeBtn = currentItem.querySelector('.remove-item-btn');
        if (removeBtn) {
            removeBtn.disabled = true;
            removeBtn.style.opacity = '0.5';
            removeBtn.style.cursor = 'not-allowed';
        }
        
        // Add a visual indicator that the item is locked
        const lockIndicator = document.createElement('div');
        lockIndicator.className = 'lock-indicator';
        lockIndicator.innerHTML = '✓ Completed';
        lockIndicator.style.cssText = 'color: #28a745; font-size: 0.8rem; font-weight: bold; margin-top: 0.25rem;';
        currentItem.appendChild(lockIndicator);
    }
    
    lineItemCounter++;
    const container = document.getElementById('line-items-container');
    const newItem = document.createElement('div');
    newItem.className = 'line-item';
    newItem.setAttribute('data-item-id', lineItemCounter);
    newItem.setAttribute('data-item-index', lineItemCounter - 1);
    
    newItem.innerHTML = `
        <div class="form-row" data-row="line-item">
            <div class="form-group" data-field="item-name">
                <label id="lbl-item-name-${lineItemCounter}">Item Name:</label>
                <input type="text" id="item-name-${lineItemCounter}" class="item-name form-input" data-field-type="text" data-item-field="name" data-item-id="${lineItemCounter}" placeholder="Enter item name" required>
            </div>
            <div class="form-group" data-field="item-quantity">
                <label id="lbl-item-quantity-${lineItemCounter}">Quantity:</label>
                <input type="number" id="item-quantity-${lineItemCounter}" class="item-quantity form-input" data-field-type="number" data-item-field="quantity" data-item-id="${lineItemCounter}" min="1" value="1" required>
            </div>
            <div class="form-group" data-field="item-price">
                <label id="lbl-item-price-${lineItemCounter}">Unit Price:</label>
                <input type="number" id="item-price-${lineItemCounter}" class="item-price form-input" data-field-type="number" data-item-field="price" data-item-id="${lineItemCounter}" step="0.01" min="0" placeholder="0.00" required>
            </div>
            <div class="form-group" data-field="item-total">
                <label id="lbl-item-total-${lineItemCounter}">Total:</label>
                <input type="number" id="item-total-${lineItemCounter}" class="item-total form-input" data-field-type="number" data-item-field="total" data-item-id="${lineItemCounter}" step="0.01" readonly>
            </div>
            <div class="form-group" data-field="item-actions">
                <button type="button" id="btn-remove-item-${lineItemCounter}" class="remove-item-btn action-button" data-action="remove-item" data-item-id="${lineItemCounter}" onclick="removeLineItem(this)">Remove</button>
            </div>
        </div>
    `;
    
    container.appendChild(newItem);
    
    // Add event listeners to the new line item
    const quantityInput = newItem.querySelector('.item-quantity');
    const priceInput = newItem.querySelector('.item-price');
    
    quantityInput.addEventListener('input', () => calculateLineItemTotal(newItem));
    priceInput.addEventListener('input', () => calculateLineItemTotal(newItem));
    
    // Calculate initial total
    calculateLineItemTotal(newItem);
}

function removeLineItem(button) {
    const lineItem = button.closest('.line-item');
    lineItem.remove();
    calculateInvoiceTotals();
}

function calculateLineItemTotal(lineItem) {
    const quantity = parseFloat(lineItem.querySelector('.item-quantity').value) || 0;
    const price = parseFloat(lineItem.querySelector('.item-price').value) || 0;
    const total = quantity * price;
    
    lineItem.querySelector('.item-total').value = total.toFixed(2);
    calculateInvoiceTotals();
}

function calculateInvoiceTotals() {
    const lineItems = document.querySelectorAll('.line-item');
    let subtotal = 0;
    
    lineItems.forEach(item => {
        const total = parseFloat(item.querySelector('.item-total').value) || 0;
        subtotal += total;
    });
    
    // Update subtotal display
    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    
    // Get tax and total from inputs (allow manual override)
    const taxInput = document.getElementById('tax-input');
    const totalInput = document.getElementById('total-amount-input');
    
    // If tax input is empty or 0, calculate default 10% tax
    let tax = parseFloat(taxInput.value) || 0;
    if (tax === 0) {
        tax = subtotal * 0.1; // 10% tax
        taxInput.value = tax.toFixed(2);
    }
    
    // If total input is empty or 0, calculate default total
    let totalAmount = parseFloat(totalInput.value) || 0;
    if (totalAmount === 0) {
        totalAmount = subtotal + tax;
        totalInput.value = totalAmount.toFixed(2);
    }
}

function getLineItemsData() {
    const lineItems = [];
    document.querySelectorAll('.line-item').forEach(item => {
        const name = item.querySelector('.item-name').value.trim();
        const quantity = parseInt(item.querySelector('.item-quantity').value) || 0;
        const price = parseFloat(item.querySelector('.item-price').value) || 0;
        const total = parseFloat(item.querySelector('.item-total').value) || 0;
        
        if (name && quantity > 0 && price > 0) {
            lineItems.push({
                name,
                quantity,
                unitPrice: price,
                total
            });
        }
    });
    return lineItems;
}

// Handle invoice form submission
const form = document.getElementById('invoice-form');
const messageDiv = document.getElementById('form-message');

form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const lineItems = getLineItemsData();
    const subtotal = parseFloat(document.getElementById('subtotal').textContent.replace('$', ''));
    const tax = parseFloat(document.getElementById('tax-input').value) || 0;
    const totalAmount = parseFloat(document.getElementById('total-amount-input').value) || 0;
    
    const invoice = {
        invoiceNo: form.invoiceNo.value.trim(),
        customer: form.customer.value.trim(),
        status: form.status.value,
        issuedDate: form.issuedDate.value,
        dueDate: form.dueDate.value,
        lineItems: lineItems,
        subtotal: subtotal,
        tax: tax,
        totalAmount: totalAmount
    };
    
    if (!invoice.invoiceNo || !invoice.customer || !invoice.issuedDate || !invoice.dueDate) {
        messageDiv.textContent = 'Please fill in all required fields.';
        messageDiv.style.color = 'red';
        return;
    }
    
    if (lineItems.length === 0) {
        messageDiv.textContent = 'Please add at least one line item.';
        messageDiv.style.color = 'red';
        return;
    }
    
    // Save to localStorage
    let invoices = JSON.parse(localStorage.getItem('invoices') || '[]');
    invoices.push(invoice);
    localStorage.setItem('invoices', JSON.stringify(invoices));
    
    messageDiv.textContent = 'Invoice submitted successfully!';
    messageDiv.style.color = '#27ae60';
    form.reset();
    
    // Reset line items to initial state
    const container = document.getElementById('line-items-container');
    container.innerHTML = `
        <div class="line-item" data-item-id="1" data-item-index="0">
            <div class="form-row" data-row="line-item">
                <div class="form-group" data-field="item-name">
                    <label id="lbl-item-name-1">Item Name:</label>
                    <input type="text" id="item-name-1" class="item-name form-input" data-field-type="text" data-item-field="name" data-item-id="1" placeholder="Enter item name" required>
                </div>
                <div class="form-group" data-field="item-quantity">
                    <label id="lbl-item-quantity-1">Quantity:</label>
                    <input type="number" id="item-quantity-1" class="item-quantity form-input" data-field-type="number" data-item-field="quantity" data-item-id="1" min="1" value="1" required>
                </div>
                <div class="form-group" data-field="item-price">
                    <label id="lbl-item-price-1">Unit Price:</label>
                    <input type="number" id="item-price-1" class="item-price form-input" data-field-type="number" data-item-field="price" data-item-id="1" step="0.01" min="0" placeholder="0.00" required>
                </div>
                <div class="form-group" data-field="item-total">
                    <label id="lbl-item-total-1">Total:</label>
                    <input type="number" id="item-total-1" class="item-total form-input" data-field-type="number" data-item-field="total" data-item-id="1" step="0.01" readonly>
                </div>
                <div class="form-group" data-field="item-actions">
                    <button type="button" id="btn-remove-item-1" class="remove-item-btn action-button" data-action="remove-item" data-item-id="1" onclick="removeLineItem(this)">Remove</button>
                </div>
            </div>
        </div>
    `;
    
    // Reset line item counter and add event listeners
    lineItemCounter = 1;
    setupLineItemEventListeners();
    calculateInvoiceTotals();
    
    renderInvoices();
});

// Render invoices in the table
function renderInvoices() {
    const tbody = document.querySelector('#invoice-table-body');
    tbody.innerHTML = '';
    const invoices = JSON.parse(localStorage.getItem('invoices') || '[]');
    
    invoices.forEach((inv, index) => {
        const tr = document.createElement('tr');
        tr.setAttribute('data-row-index', index);
        tr.setAttribute('data-invoice-no', inv.invoiceNo);
        
        const itemCount = inv.lineItems ? inv.lineItems.length : 0;
        const itemsText = itemCount === 1 ? '1 item' : `${itemCount} items`;
        
        // Add visual indicator for unfiltered rows
        const rowClass = inv.isUnfiltered ? 'unfiltered-row' : '';
        const statusDisplay = inv.isUnfiltered && inv.errorMessage ? 
            `<span style="color: #dc3545; font-weight: bold;">${inv.status}</span>` : 
            inv.status;
        
        tr.className = rowClass;
        tr.innerHTML = `
            <td id="td-invoice-no-${index}" data-cell="invoice-no">
                ${inv.isUnfiltered ? '🔍 ' : ''}${inv.invoiceNo}
            </td>
            <td id="td-customer-${index}" data-cell="customer">${inv.customer}</td>
            <td id="td-items-${index}" data-cell="items">${itemsText}</td>
            <td id="td-amount-${index}" data-cell="amount">$${inv.totalAmount.toFixed(2)}</td>
            <td id="td-status-${index}" data-cell="status">${statusDisplay}</td>
            <td id="td-actions-${index}" data-cell="actions">
                <button id="btn-view-${index}" onclick="viewInvoiceDetails(${index})" class="view-btn action-button" data-action="view-invoice" data-invoice-index="${index}">View</button>
                <button id="btn-delete-${index}" onclick="deleteInvoice(${index})" class="delete-btn action-button" data-action="delete-invoice" data-invoice-index="${index}">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function viewInvoiceDetails(index) {
    const invoices = JSON.parse(localStorage.getItem('invoices') || '[]');
    const invoice = invoices[index];
    
    let details = `Invoice: ${invoice.invoiceNo}\n`;
    details += `Customer: ${invoice.customer}\n`;
    details += `Status: ${invoice.status}\n`;
    details += `Issued Date: ${invoice.issuedDate}\n`;
    details += `Due Date: ${invoice.dueDate}\n`;
    
    // Show if this is an unfiltered row
    if (invoice.isUnfiltered) {
        details += `Type: Unfiltered Row\n`;
        details += `Processed At: ${new Date(invoice.processedAt).toLocaleString()}\n`;
        if (invoice.errorMessage) {
            details += `Error: ${invoice.errorMessage}\n`;
        }
    }
    
    details += `\nLine Items:\n`;
    
    invoice.lineItems.forEach((item, i) => {
        details += `${i + 1}. ${item.name} - Qty: ${item.quantity} x $${item.unitPrice.toFixed(2)} = $${item.total.toFixed(2)}\n`;
    });
    
    details += `\nSubtotal: $${invoice.subtotal.toFixed(2)}\n`;
    details += `Tax: $${invoice.tax.toFixed(2)}\n`;
    details += `Total: $${invoice.totalAmount.toFixed(2)}`;
    
    // Show original data if available
    if (invoice.originalData) {
        details += `\n\nOriginal Data:\n`;
        details += JSON.stringify(invoice.originalData, null, 2);
    }
    
    alert(details);
}

function deleteInvoice(index) {
    if (confirm('Are you sure you want to delete this invoice?')) {
        let invoices = JSON.parse(localStorage.getItem('invoices') || '[]');
        invoices.splice(index, 1);
        localStorage.setItem('invoices', JSON.stringify(invoices));
        renderInvoices();
    }
}

function setupLineItemEventListeners() {
    // Add event listeners to the initial line item
    const initialItem = document.querySelector('.line-item');
    if (initialItem) {
        const quantityInput = initialItem.querySelector('.item-quantity');
        const priceInput = initialItem.querySelector('.item-price');
        
        quantityInput.addEventListener('input', () => calculateLineItemTotal(initialItem));
        priceInput.addEventListener('input', () => calculateLineItemTotal(initialItem));
        
        // Calculate initial total
        calculateLineItemTotal(initialItem);
    }
    
    // Add event listeners for tax and total inputs
    const taxInput = document.getElementById('tax-input');
    const totalInput = document.getElementById('total-amount-input');
    
    if (taxInput) {
        taxInput.addEventListener('input', () => {
            const subtotal = parseFloat(document.getElementById('subtotal').textContent.replace('$', '')) || 0;
            const tax = parseFloat(taxInput.value) || 0;
            const newTotal = subtotal + tax;
            totalInput.value = newTotal.toFixed(2);
        });
    }
    
    if (totalInput) {
        totalInput.addEventListener('input', () => {
            const subtotal = parseFloat(document.getElementById('subtotal').textContent.replace('$', '')) || 0;
            const total = parseFloat(totalInput.value) || 0;
            const newTax = total - subtotal;
            taxInput.value = newTax.toFixed(2);
        });
    }
}

// UIPath-friendly helper functions
function fillInvoiceForm(invoiceData) {
    // Fill basic invoice information
    if (invoiceData.invoiceNo) {
        document.getElementById('invoiceNo').value = invoiceData.invoiceNo;
    }
    if (invoiceData.customer) {
        document.getElementById('customer').value = invoiceData.customer;
    }
    if (invoiceData.status) {
        document.getElementById('status').value = invoiceData.status;
    }
    if (invoiceData.issuedDate) {
        document.getElementById('issuedDate').value = invoiceData.issuedDate;
    }
    if (invoiceData.dueDate) {
        document.getElementById('dueDate').value = invoiceData.dueDate;
    }
    
    // Fill line items
    if (invoiceData.lineItems && invoiceData.lineItems.length > 0) {
        // Clear existing line items except the first one
        const container = document.getElementById('line-items-container');
        const firstItem = container.querySelector('.line-item');
        container.innerHTML = '';
        container.appendChild(firstItem);
        
        // Reset counter
        lineItemCounter = 1;
        
        // Add line items
        invoiceData.lineItems.forEach((item, index) => {
            if (index > 0) {
                addLineItem();
            }
            
            const currentItem = container.querySelector(`[data-item-id="${lineItemCounter}"]`);
            if (currentItem) {
                currentItem.querySelector('.item-name').value = item.name || '';
                currentItem.querySelector('.item-quantity').value = item.quantity || 1;
                currentItem.querySelector('.item-price').value = item.unitPrice || 0;
                calculateLineItemTotal(currentItem);
            }
        });
    }
    
    // Fill tax and total if provided
    if (invoiceData.tax !== undefined) {
        document.getElementById('tax-input').value = invoiceData.tax.toFixed(2);
    }
    if (invoiceData.totalAmount !== undefined) {
        document.getElementById('total-amount-input').value = invoiceData.totalAmount.toFixed(2);
    }
}

function submitInvoiceForm() {
    document.getElementById('btn-submit-invoice').click();
}

function getFormStatus() {
    const messageDiv = document.getElementById('form-message');
    return {
        text: messageDiv.textContent,
        color: messageDiv.style.color,
        hasError: messageDiv.style.color === 'red'
    };
}

// Helper function to get the current active line item
function getCurrentActiveLineItem() {
    return document.querySelector('.line-item:not([style*="readonly"])');
}

// Helper function to check if a line item is locked
function isLineItemLocked(itemId) {
    const item = document.querySelector(`[data-item-id="${itemId}"]`);
    if (item) {
        const inputs = item.querySelectorAll('input');
        return inputs[0] && inputs[0].readOnly;
    }
    return false;
}

// Function to save unfiltered row to datatable
function saveUnfilteredRowToDataTable(invoiceUnfilteredRow) {
    try {
        // Get existing invoices from localStorage
        let invoices = JSON.parse(localStorage.getItem('invoices') || '[]');
        
        // Create a new invoice entry from the unfiltered row
        const newInvoice = {
            invoiceNo: invoiceUnfilteredRow.invoiceNo || `UNFILTERED_${Date.now()}`,
            customer: invoiceUnfilteredRow.customer || 'Unknown Customer',
            status: invoiceUnfilteredRow.status || 'Pending',
            issuedDate: invoiceUnfilteredRow.issuedDate || new Date().toISOString().split('T')[0],
            dueDate: invoiceUnfilteredRow.dueDate || new Date().toISOString().split('T')[0],
            lineItems: invoiceUnfilteredRow.lineItems || [],
            subtotal: invoiceUnfilteredRow.subtotal || 0,
            tax: invoiceUnfilteredRow.tax || 0,
            totalAmount: invoiceUnfilteredRow.totalAmount || 0,
            isUnfiltered: true, // Flag to identify unfiltered rows
            originalData: invoiceUnfilteredRow, // Store the complete original data
            processedAt: new Date().toISOString()
        };
        
        // Add to the beginning of the array to show most recent first
        invoices.unshift(newInvoice);
        
        // Save back to localStorage
        localStorage.setItem('invoices', JSON.stringify(invoices));
        
        // Update the display
        renderInvoices();
        
        return {
            success: true,
            message: 'Unfiltered row saved successfully',
            invoiceIndex: 0 // Since we added to the beginning
        };
    } catch (error) {
        console.error('Error saving unfiltered row:', error);
        return {
            success: false,
            message: 'Error saving unfiltered row: ' + error.message
        };
    }
}

// Function to save unfiltered row with error handling (for RPA workflows)
function saveUnfilteredRowWithErrorHandling(invoiceUnfilteredRow, errorMessage = null) {
    try {
        let invoices = JSON.parse(localStorage.getItem('invoices') || '[]');
        
        const newInvoice = {
            invoiceNo: invoiceUnfilteredRow.invoiceNo || `UNFILTERED_${Date.now()}`,
            customer: invoiceUnfilteredRow.customer || 'Unknown Customer',
            status: errorMessage ? 'Error' : (invoiceUnfilteredRow.status || 'Pending'),
            issuedDate: invoiceUnfilteredRow.issuedDate || new Date().toISOString().split('T')[0],
            dueDate: invoiceUnfilteredRow.dueDate || new Date().toISOString().split('T')[0],
            lineItems: invoiceUnfilteredRow.lineItems || [],
            subtotal: invoiceUnfilteredRow.subtotal || 0,
            tax: invoiceUnfilteredRow.tax || 0,
            totalAmount: invoiceUnfilteredRow.totalAmount || 0,
            isUnfiltered: true,
            originalData: invoiceUnfilteredRow,
            errorMessage: errorMessage, // Store error message if any
            processedAt: new Date().toISOString()
        };
        
        invoices.unshift(newInvoice);
        localStorage.setItem('invoices', JSON.stringify(invoices));
        renderInvoices();
        
        return {
            success: true,
            message: errorMessage ? 'Unfiltered row saved with error' : 'Unfiltered row saved successfully',
            invoiceIndex: 0,
            hasError: !!errorMessage
        };
    } catch (error) {
        console.error('Error saving unfiltered row with error handling:', error);
        return {
            success: false,
            message: 'Error saving unfiltered row: ' + error.message
        };
    }
}

// Function to check if invoice data is empty (for RPA condition checking)
function isInvoiceDataEmpty(invoiceUnfilteredRow) {
    if (!invoiceUnfilteredRow) return true;
    
    // Check if any required fields are empty
    const requiredFields = ['invoiceNo', 'customer', 'issuedDate', 'dueDate'];
    for (const field of requiredFields) {
        if (!invoiceUnfilteredRow[field] || invoiceUnfilteredRow[field].toString().trim() === '') {
            return true;
        }
    }
    
    // Check if line items are empty
    if (!invoiceUnfilteredRow.lineItems || invoiceUnfilteredRow.lineItems.length === 0) {
        return true;
    }
    
    // Check if any line item has empty required fields
    for (const item of invoiceUnfilteredRow.lineItems) {
        if (!item.name || !item.quantity || !item.unitPrice) {
            return true;
        }
    }
    
    return false;
}

// Function to mark unfiltered row with missing value error
function markUnfilteredRowWithMissingValueError(invoiceUnfilteredRow) {
    return saveUnfilteredRowWithErrorHandling(invoiceUnfilteredRow, 'Missing Value Error!');
}

// Initial setup
document.addEventListener('DOMContentLoaded', function() {
    setupLineItemEventListeners();
    renderInvoices();
    showSection('process');
}); 