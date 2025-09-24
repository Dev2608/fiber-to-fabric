'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
  
    await queryInterface.bulkInsert('main_modules', [ 
     {
      id : 1,
      name: 'Company',
      label : 'Company'
     },
     {
      id : 2,
      name: 'users',
      label : 'Users Master'
     },
     {
      id : 3,
      name: 'machine',
      label : 'Machines'
     },
     {
      id : 4,
      name: 'yarn-stock',
      label : 'Yarn Stock'
     },
     {
      id : 5,
      name: 'order-master',
      label : 'Order Master'
     },
     {
      id : 6,
      name: 'purchase',
      label : 'Purchase'
     },
     {
      id : 7,
      name: 'quality-master',
      label : 'Quality Master'
     },
     {
      id : 8,
      name: 'job',
      label : 'Job'
     },
     {
      id : 9,
      name : 'sale',
      label : 'Sale'
     },
     {
       id : 10,
       name : "production",
       label : "Production"
     },
     {
      id : 12,
      name : "beam-card",
      label : "Beam Card"
     },
     // todo : baki aya thi
     {
       id : 11,
       name : "account",
       label : "Account"
     },{
      id : 13,
      name : "Task Assignment",
      label : "Task Assignment"
     },
     {
       id : 14,
       name : "daily-reports",
       label : "Daily Reports"
     },
     {
       id : 15,
       name : "material",
       label : "Material"
     }
    ])

    await queryInterface.bulkInsert('sub_modules', [
      {
        id : 1,
        name: 'Company',
        label : 'Company',
        path : '/company',
        main_module_id : 1,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },
      {
        id : 2,
        name: 'supervisor',
        label : 'Supervisors',
        path : '/supervisor',
        main_module_id : 2,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },
      {
        id : 3,
        name: 'broker',
        label : 'Broker',
        path : '/broker',
        main_module_id : 2,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },
      {
        id : 4,
        name: 'party',
        label : 'Parties',
        path : '/party',
        main_module_id : 2,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },
      {
        id : 5,
        name: 'supplier',
        path : '/supplier',
        label : 'Suppliers',
        main_module_id : 2,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },
      {
       id : 6,
       name: 'employee',
       path : '/employee',
       label : 'Employees',
       main_module_id : 2,
       operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },
      {
          id : 7,
          name: 'collection user',
          path : '/collection_user',
          label : 'Collection Users',
          main_module_id : 2,
          operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },
      {
        id : 8,
        name: 'accountant',
        path : '/accountant',
        label : 'Accountants',
        main_module_id : 2,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },
      {
        id : 9,
        name: 'vehicle user',
        path : '/vehicle',
        label : 'Vehicle Users',
        main_module_id : 2,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },
      {
        id : 11,
        name: 'machine',
        label : 'Machines',
        path : '/machine',
        main_module_id : 3,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },
      {
        id : 12,
        name: 'yarn-stock-company',
        label : 'Yarn Stock Company',
        path : '/yarn-stock/company',
        main_module_id : 4,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },
      {
        id : 13,
        name: 'yarn-order',
        label : 'Yarn Order',
        path : '/order-master/yarn-order',
        main_module_id : 5,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },
      {
        id : 14,
        name: 'size-beam-order',
        label : 'Size Beam Order',
        path : '/order-master/size-beam-order',
        main_module_id : 5,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
      },
      {
        id : 15,
        name: 'yarn-receive-challan',
        label : 'Yarn Receive Challan',
        path : '/yarn-stock/yarn-receive-challan',
        main_module_id : 6,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },
      {
        id : 16,
        name: 'inhouse-quality',
        label : 'Inhouse Quality',
        path : '/quality-master/inhouse-quality',
        main_module_id : 7,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },
      {
        id : 17,
        name: 'trading-quality',
        label : 'Trading Quality',
        path : '/quality-master/trading-quality',
        main_module_id : 7,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },
      {
        id : 18,
        name: 'job-beam-receive',
        label : 'Job beam receive',
        path : '/job/receive/beam',
        main_module_id : 8,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },{
        id : 19,
        name : 'job-yarn-sent',
        path : '/job/sent/yarn',
        label : 'Job yarn sent',
        main_module_id : 8,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },{
        id : 20,
        name : 'job-yarn-stock-report',
        path : '/report/yarn_stock_report',
        label : 'Job yarn stock report',
        main_module_id : 8,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },{
        id : 21,
        name : 'job-production',
        path : '/job/report/job_production',
        label : 'Job production',
        main_module_id : 8,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },{
        id : 22,
        name : 'job-taka',
        path : '/job/report/job_taka',
        label : 'Job taka',
        main_module_id : 8,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },{
        id : 23,
        name : 'job_taka_bill',
        path : '/job/taka/bill/',
        label : 'Job taka bill',
        main_module_id : 8,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },{
        id : 24,
        name : 'job-beam-sent',
        path : '/job/sent/beam',
        label : 'Job beam sent',
        main_module_id : 8,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },{
        id : 25,
        name : 'rework-challan',
        path : '/job/challan/rework',
        label : 'Rework Challan',
        main_module_id : 8,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },{
        id : 26,
        name : "rework-bill-challan",
        path : "/job/challan/rework/bill",
        label : "Rework Bill",
        main_module_id : 8,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },
      {
        id : 27,
        name : "rework-taka-challan",
        path : "/job/challan/receive/rework-taka",
        label : "Rework Taka",
        main_module_id : 8,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
      },
      {
        id : 28,
        name : "yarn-sale",
        path : "/sale/challan/yarn-sale",
        label : "Yarn Sale",
        main_module_id : 9,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
    }, {
        id : 29,
        name : "yarn_sale_bill",
        path : "/sale/challan/yarn-sale/bill",
        label : "Yarn Sale Bill",
        main_module_id : 9,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
    }, {
        id : 30,
        name : 'job-work',
        path : '/sale/challan/job-work',
        label : 'Job Work',
        main_module_id : 9,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
    },
    {
        id : 31,
        name : 'Job_work_bill',
        path : '/sale/challan/job-work/bill',
        label : 'Job Work Bill',
        main_module_id : 9,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
    }, 
    {
        id : 32,
        name : "beam-sale",
        path : "/sale/challan/beam-sale",
        label : "Beam Sale",
        main_module_id : 9,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
    },
     {
        id : 33,
        name : "beam_sale_bill",
        path : "/sale/challan/beam-sale/bill",
        label : "Beam Sale Bill",
        main_module_id : 9,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
     },
     {
        id : 34,
        name : "job_gray_sale_bill",
        path : "/sale/challan/job-gray-sale/bill",
        label : "Job Gray Sale Bill",
        main_module_id : 9,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
     },
     {
        id : 35,
        name : "sale_bill",
        path : "/sale/bill/create",
        label : "Sale Bill",
        main_module_id : 9,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
     },
     {
        id : 36,
        name : "sale-challan",
        path : "/sale/challan/create",
        label : "Sale Challan",
        main_module_id : 9,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
     }, {
        id : 37,
        name : "sale_challan_return",
        path : "/sale/challan/return",
        label : "Sale Challan Return",
        main_module_id : 9,
        operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
     },
     {
      id : 38,
      name : "inhouse-production",
      path : "/production/create",
      label : "Inhouse Production",
      main_module_id : 10,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
    },{
      id : 39,
      name : "opening-production",
      path : "/production/opning",
      label : "Opening Production",
      main_module_id : 10,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
    },
    {
      id : 40,
      name : "taka-cutting",
      path : "/production/taka-cutting",
      label : "Taka Cutting",
      main_module_id : 10,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
    },
    {
      id : 41,
      name : "folding-production",
      path : "/production/folding",
      label : "Folding Production",
      main_module_id : 10,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
    },{
      id : 42,
      name : "purchase-taka",
      path : "/purchase/taka",
      label : "Purchase Taka",
      main_module_id : 6,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
    },{
      id : 43,
      name : "purchase_taka_return",
      path : "/purchase/retrun",
      label : "Purchase Taka Return",
      main_module_id : 6,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
    },{
      id : 44,
      name : "purchase_taka_bill",
      path : "/purchase/taka/bill",
      label : "Purchase Taka Bill",
      main_module_id : 6,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
    },{
      id : 45,
      name : "general-purchase-entry",
      path : "/purchase/general-purchase-entry",
      label : "General Purchase Entry",
      main_module_id : 6,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export'])
    },{
      id : 46,
      name: 'recive-size-beam-order',
      label : 'Receive Size Beam',
      path : '/order-master/recive-size-beam',
      main_module_id : 6,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 47,
      name: 'recive-size-beam-order-return',
      label : 'Receive Size Beam Return',
      path : '/order-master/recive-size-beam',
      main_module_id : 6,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    }, 
    {
      id : 48,
      name: 'recive-size-beam-bill',
      label : 'Receive Size Beam Bill',
      path : '/order-master/recive-size-beam',
      main_module_id : 6,
      operations : JSON.stringify(['create','read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 49,
      name: 'gray-order',
      label : 'Gray Order',
      path : '/order-master/gray-order',
      main_module_id : 5,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 50,
      name: 'schedule-delivery',
      label : 'Schedule Delivery',
      path : '/order-master/schedule-delivery/',
      main_module_id : 5,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },{
      id : 51,
      name: 'beam-stock-report',
      label : 'Beam Stock Report',
      path : '-',
      main_module_id : 12,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },{
      id : 52,
      name: 'beam-load',
      label : 'Load New Beam',
      path : '-',
      main_module_id : 12,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 53,
      name: 'beam-stock-report',
      label : 'Beam Stock Report',
      path : '-',
      main_module_id : 12,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 54,
      name: 'today-beam-report',
      label : 'Today Beam Report',
      path : '-',
      main_module_id : 12,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 55,
      name: 'passbook-audit',
      label : 'Passbook Audit',
      path : '-',
      main_module_id : 11,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print', 'permanent-delete'])
    },
    // {
    //   id : 56,
    //   name: 'cashbook-audit',
    //   label : 'Passbook Audit',
    //   path : '-',
    //   main_module_id : 11,
    //   operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    // },
    {
      id : 57,
      name: 'cashbook-audit',
      label : 'Passbook Audit',
      path : '-',
      main_module_id : 11,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 58,
      name: 'journal-voucher',
      label : 'Journal Voucher',
      path : '-',
      main_module_id : 11,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 59,
      name: 'contract-statement',
      label : 'Contract Statement',
      path : '-',
      main_module_id : 11,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 60,
      name: 'account-bill',
      label : 'Account Bill',
      path : '-',
      main_module_id : 11,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 61,
      name: 'current-opening',
      label : 'Current Opening',
      path : '-',
      main_module_id : 11,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 62,
      name: 'credit_note',
      label : 'Credit Note',
      path : '-',
      main_module_id : 11,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 63,
      name: 'debit_note',
      label : 'Debit Note',
      path : '-',
      main_module_id : 11,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 64,
      name: 'salary_report',
      label : 'Salary Report',
      path : '-',
      main_module_id : 11,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 65,
      name: 'cost-per-meter',
      label : 'Cost Per Meter',
      path : '-',
      main_module_id : 11,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },{
      id : 66,
      name: 'yarn-receive-bill',
      label : 'Yarn Receive Bill',
      path : '-',
      main_module_id : 6,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 67,
      name: 'monthly-production-report',
      label : 'Monthly Production Report',
      path : '-',
      main_module_id : 10,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 68,
      name: 'opening-production-stock',
      label : 'Opening Production Stock',
      path : '-',
      main_module_id : 10,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 69,
      name: 'job-beam-sent-report',
      label : 'Job Beam Sent Report',
      path : '-',
      main_module_id : 8,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 70,
      name: 'job-yarn-stock-report',
      label : 'Job Yarn Stock Report',
      path : '-',
      main_module_id : 8,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 71,
      name: 'task-assignment',
      label : 'Task Assignment',
      path : '-',
      main_module_id : 13,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 72,
      name: 'other-report',
      label : 'Other Report',
      path : '-',
      main_module_id : 14,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 73,
      name: 'employee-attandance-report',
      label : 'Employee Attandance Report',
      path : '-',
      main_module_id : 14,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 74,
      name: 'wastage-report',
      label : 'Wastage Report',
      path : '-',
      main_module_id : 14,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 75,
      name: 'denierwise-wastage-report',
      label : 'Denierwise Wastage Report',
      path : '-',
      main_module_id : 14,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 76,
      name: 'wastage-report-task',
      label : 'Wastage Report Task',
      path : '-',
      main_module_id : 14,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 77,
      name: 'daily_tfo_report',
      label : 'Daily TFO Report',
      path : '-',
      main_module_id : 14,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 78,
      name: 'winding-report',
      label : 'Winding Report',
      path : '-',
      main_module_id : 14,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 79,
      name: 'roll-stock-report',
      label : 'Roll Stock Report',
      path : '-',
      main_module_id : 14,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 80,
      name: 'assign-roll-report',
      label : 'Assign Roll Report',
      path : '-',
      main_module_id : 14,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 81,
      name: 'check-taka-report',
      label : 'Check Taka Report',
      path : '-',
      main_module_id : 14,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id : 82,
      name: 'sales-report',
      label : 'Sales Report',
      path : '-',
      main_module_id : 11,
      operations : JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id: 83,
      name: 'purchase-report',
      label: 'Purchase Report',
      path: '-',
      main_module_id: 11,
      operations: JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id: 84,
      name: 'ledger-report',
      label: 'Ledger Report',
      path: '-',
      main_module_id: 11,
      operations: JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id: 85,
      name: 'particular-ledger-report',
      label: 'Particular Ledger Report',
      path: '-',
      main_module_id: 11,
      operations: JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id: 86,
      name: 'gstr-1-report',
      label: 'GSTR-1 Report',
      path: '-',
      main_module_id: 11,
      operations: JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id: 87,
      name: 'gstr-2-report',
      label: 'GSTR-2 Report',
      path: '-',
      main_module_id: 11,
      operations: JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id: 88,
      name: 'gstr-3b-report',
      label: 'GSTR-3B Report',
      path: '-',
      main_module_id: 11,
      operations: JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id: 89,
      name: 'passbook-cashbook-balance',
      label: 'Passbook Cashbook Balance',
      path: '-',
      main_module_id: 11,
      operations: JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id: 90,
      name: 'turnover',
      label: 'Turnover',
      path: '-',
      main_module_id: 11,
      operations: JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id: 91,
      name: 'live-stock-report',
      label: 'Live Stock Report',
      path: '-',
      main_module_id: 11,
      operations: JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id: 92,
      name: 'monthly-transaction-report',
      label: 'Monthly Transaction Report',
      path: '-',
      main_module_id: 11,
      operations: JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id: 93,
      name: 'sundry-debtors',
      label: 'Sundry Debtors',
      path: '-',
      main_module_id: 11,
      operations: JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print', 'payment'])
    },
    {
      id: 94,
      name: 'sundry-creditors',
      label: 'Sundry Creditors',
      path: '-',
      main_module_id: 11,
      operations: JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print', 'payment'])
    },
    {
      id: 95,
      name: 'material',
      label: 'Material',
      path: '-',
      main_module_id: 15,
      operations: JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id: 96,
      name: 'payment',
      label: 'Payment',
      path: '-',
      main_module_id: 11,
      operations: JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id: 97,
      name: 'beam_sale_return',
      label: 'Beam Sale Return',
      path: '-',
      main_module_id: 9,
      operations: JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id: 98,
      name: 'yarn_sale_return',
      label: 'Yarn Sale Return',
      path: '-',
      main_module_id: 9,
      operations: JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
    {
      id: 99,
      name: 'general-purchase-entry_return',
      label: 'General Purchase Entry Return',
      path: '-',
      main_module_id: 6,
      operations: JSON.stringify(['create', 'read', 'update', 'delete', 'export', 'print'])
    },
  ])

    // await queryInterface.bulkInsert('module_permissions', 
    // [
    //   {
    //     id: 1,
    //     sub_module_id: 1,
    //     company_id: 6,
    //     user_permission: JSON.stringify({ "5": { "read": 1, "create": 1, "delete": 1, "export": 1, "update": 1 } })
    //   },
    //   {
    //     id: 2,
    //     sub_module_id: 2,
    //     company_id: 6,
    //     user_permission: JSON.stringify({ "5": { "read": 1, "create": 1, "delete": 1, "export": 1, "update": 1 } })
    //   },
    //   {
    //     id: 3,
    //     sub_module_id: 3,
    //     company_id: 6,
    //     user_permission: JSON.stringify({ "5": { "read": 1, "create": 1, "delete": 1, "export": 1, "update": 1 } })
    //   },
    //   {
    //     id: 4,
    //     sub_module_id: 4,
    //     company_id: 6,
    //     user_permission: JSON.stringify({ "5": { "read": 1, "create": 1, "delete": 1, "export": 1, "update": 1 } })
    //   },
    //   {
    //     id: 5,
    //     sub_module_id: 5,
    //     company_id: 6,
    //     user_permission: JSON.stringify({ "5": { "read": 1, "create": 1, "delete": 1, "export": 1, "update": 1 } })
    //   },
    //   {
    //     id: 6,
    //     sub_module_id: 6,
    //     company_id: 6,
    //     user_permission: JSON.stringify({ "5": { "read": 1, "create": 1, "delete": 1, "export": 1, "update": 1 } })
    //   },
    //   {
    //     id: 7,
    //     sub_module_id: 7,
    //     company_id: 6,
    //     user_permission: JSON.stringify({ "5": { "read": 1, "create": 1, "delete": 1, "export": 1, "update": 1 } })
    //   },
    //   {
    //     id: 8,
    //     sub_module_id: 8,
    //     company_id: 6,
    //     user_permission: JSON.stringify({ "5": { "read": 1, "create": 1, "delete": 1, "export": 1, "update": 1 } })
    //   },
    //   {
    //     id: 9,
    //     sub_module_id: 9,
    //     company_id: 6,
    //     user_permission: JSON.stringify({ "5": { "read": 1, "create": 1, "delete": 1, "export": 1, "update": 1 } })
    //   },
    //   {
    //     id: 10,
    //     sub_module_id: 10,
    //     company_id: 6,
    //     user_permission: JSON.stringify({ "5": { "read": 1, "create": 1, "delete": 1, "export": 1, "update": 1 } })
    //   },
    //   {
    //     id: 11,
    //     sub_module_id: 11,
    //     company_id: 6,
    //     user_permission: JSON.stringify({ "5": { "read": 1, "create": 1, "delete": 1, "export": 1, "update": 1 } })
    //   },
    //   {
    //     id: 12,
    //     sub_module_id: 12,
    //     company_id: 6,
    //     user_permission: JSON.stringify({ "5": { "read": 1, "create": 1, "delete": 1, "export": 1, "update": 1 } })
    //   },
    //   {
    //     id: 13,
    //     sub_module_id: 13,
    //     company_id: 5,
    //     user_permission: JSON.stringify({ "4": { "read": 1, "create": 1, "delete": 1, "export": 1, "update": 1 } })
    //   }
    // ]
    // )
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add commands to revert seed here.
     *
     * Example:
     * await queryInterface.bulkDelete('People', null, {});
     */
    await queryInterface.bulkDelete('main_modules', null, {})
    await queryInterface.bulkDelete('sub_modules', null, {})
    // await queryInterface.bulkDelete('module_permissions', null, {})
  }
};
