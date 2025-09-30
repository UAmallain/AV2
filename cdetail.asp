<%@ Language=VBScript %>
<%Response.Expires=0%>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Contact Details - Agent Portal</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="mega-menu.css">
    <style>
        /* Page specific styles */
        .contact-container {
            max-width: 1200px;
            margin: 2rem auto;
            padding: 0 1rem;
        }

        .contact-section {
            background-color: var(--bg-primary);
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-md);
            margin-bottom: 2rem;
            overflow: hidden;
        }

        .section-header {
            background-color: var(--primary-color);
            color: white;
            padding: 1.5rem 2rem;
        }

        .section-header h2 {
            font-size: 1.5rem;
            font-weight: 600;
            margin: 0;
        }

        .section-content {
            padding: 2rem;
        }

        .info-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 1.5rem;
            margin-bottom: 2rem;
        }

        .info-item {
            display: flex;
            flex-direction: column;
            gap: 0.25rem;
        }

        .info-label {
            font-size: 0.875rem;
            color: var(--text-secondary);
            font-weight: 500;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }

        .info-value {
            color: var(--text-primary);
            font-weight: 500;
        }

        .status-badge {
            display: inline-block;
            padding: 0.375rem 0.75rem;
            background-color: var(--success-color);
            color: white;
            border-radius: var(--radius-sm);
            font-weight: 600;
            font-size: 0.875rem;
        }

        .address-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 2rem;
        }

        .address-block {
            background-color: var(--bg-secondary);
            padding: 1.5rem;
            border-radius: var(--radius-md);
        }

        .address-block h4 {
            font-size: 1rem;
            font-weight: 600;
            color: var(--text-primary);
            margin-bottom: 1rem;
        }

        .notes-section {
            background-color: var(--bg-secondary);
            padding: 1.5rem;
            border-radius: var(--radius-md);
            margin-top: 1.5rem;
        }

        .notes-section h4 {
            font-size: 1rem;
            font-weight: 600;
            color: var(--text-primary);
            margin-bottom: 0.5rem;
        }

        .notes-content {
            color: var(--text-secondary);
            line-height: 1.6;
        }

        /* Sales History Table */
        .history-table {
            width: 100%;
            border-collapse: collapse;
        }

        .history-table thead {
            background-color: var(--bg-secondary);
            border-bottom: 2px solid var(--border-color);
        }

        .history-table th {
            padding: 1rem;
            text-align: left;
            font-weight: 600;
            color: var(--text-primary);
            font-size: 0.875rem;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }

        .history-table tbody tr {
            border-bottom: 1px solid var(--border-color);
            transition: background-color var(--transition-fast);
        }

        .history-table tbody tr:hover {
            background-color: var(--bg-secondary);
        }

        .history-table td {
            padding: 0.875rem 1rem;
            color: var(--text-secondary);
        }

        .paid-badge {
            display: inline-block;
            padding: 0.25rem 0.5rem;
            border-radius: var(--radius-sm);
            font-size: 0.75rem;
            font-weight: 600;
        }

        .paid-badge.yes {
            background-color: #dcfce7;
            color: #166534;
        }

        .paid-badge.no {
            background-color: #fee2e2;
            color: #991b1b;
        }

        @media (max-width: 768px) {
            .address-grid {
                grid-template-columns: 1fr;
            }

            .info-grid {
                grid-template-columns: 1fr;
            }

            .history-table {
                font-size: 0.875rem;
            }

            .history-table th,
            .history-table td {
                padding: 0.5rem;
            }
        }
    </style>
</head>
<%
	
	cid=Request.Item("cid")
'	Setup connection to database	
	strProvider = "Provider=SQLOLEDB;Data Source=dbsrv1;Initial Catalog=FenetyTW;User ID=vbuser;Password=impimp"
	Set objConn = server.createobject("ADODB.Connection")
	objconn.CommandTimeout=90
	objconn.ConnectionTimeout=60
	objConn.Open strProvider
	
	sqlContact="select main_phone,fname,lname,company,c_note,m_addr1,m_city,m_prov,m_pcode,d_addr1,d_city,d_prov,d_pcode,description,faxno,alt_phone1,alt1_description,alt_phone2,alt2_description,pk_cid,priority from contacts left join status on contacts.status = pk_scode left join alt_phone on pk_cid=cid where pk_cid=" & cid
	set rsContact=objconn.Execute(sqlcontact)
	if not rscontact.eof and not rscontact.bof then
		number=rscontact.fields("main_phone")
		fname=rscontact.fields("fname")
		lname=rscontact.fields("lname")
		company=rscontact.fields("company")
		cnotes=rscontact.fields("c_note")
		m_addr1=rscontact.fields("m_addr1")
		m_city=rscontact.fields("m_city")
		m_prov=rscontact.fields("m_prov")
		m_pcode=rscontact.fields("m_pcode")
		d_addr1=rscontact.fields("d_addr1")
		d_city=rscontact.fields("d_city")
		d_prov=rscontact.fields("d_prov")
		d_pcode=rscontact.fields("d_pcode")
		status=rscontact.fields("description")
		faxno=rscontact.fields("faxno")
		alt1=rscontact.fields("alt_phone1")
		alt1d=rscontact.fields("alt1_description")
		alt2=rscontact.fields("alt_phone2")
		alt2d=rscontact.fields("alt2_description")
		cid=rscontact.fields("pk_cid")
		priority=rscontact.fields("priority")
	end if
	rscontact.close	
	
%>		
<body>
    <!-- Mega Menu Navigation -->
    <!--#include file="mega-menu-template.html" -->

    <div class="contact-container">
        <!-- Contact Information Section -->
        <div class="contact-section">
            <div class="section-header">
                <h2>Contact Details</h2>
            </div>

            <div class="section-content">
                <!-- Status -->
                <div style="margin-bottom: 2rem;">
                    <span class="status-badge">Status: <%=status%></span>
                </div>

                <!-- Basic Information -->
                <div class="info-grid">
                    <div class="info-item">
                        <span class="info-label">Company</span>
                        <span class="info-value"><%=company%></span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Phone Number</span>
                        <span class="info-value"><%=number%></span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Priority</span>
                        <span class="info-value"><%=priority%></span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">CID</span>
                        <span class="info-value"><%=cid%></span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">First Name</span>
                        <span class="info-value"><%=fname%></span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Last Name</span>
                        <span class="info-value"><%=lname%></span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Fax Number</span>
                        <span class="info-value"><%=faxno%></span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Alt Phone 1</span>
                        <span class="info-value"><%=alt1%> <% If alt1d <> "" Then Response.Write "(" & alt1d & ")" End If %></span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Alt Phone 2</span>
                        <span class="info-value"><%=alt2%> <% If alt2d <> "" Then Response.Write "(" & alt2d & ")" End If %></span>
                    </div>
                </div>

                <!-- Customer Notes -->
                <% If cnotes <> "" Then %>
                <div class="notes-section">
                    <h4>Customer Notes</h4>
                    <div class="notes-content"><%=cnotes%></div>
                </div>
                <% End If %>

                <!-- Addresses -->
                <div class="address-grid" style="margin-top: 2rem;">
                    <div class="address-block">
                        <h4>Mail Address</h4>
                        <div><%=m_addr1%></div>
                        <div><%=m_city%>, <%=m_prov%></div>
                        <div><%=m_pcode%></div>
                    </div>
                    <div class="address-block">
                        <h4>Delivery Address</h4>
                        <div><%=d_addr1%></div>
                        <div><%=d_city%>, <%=d_prov%></div>
                        <div><%=d_pcode%></div>
                    </div>
                </div>
            </div>
        </div>
        <!-- Sales History Section -->
        <%
        sqlSalesHistory="SELECT CAID,CFNAME,CLNAME,EFNAME,ELNAME,SDATE,AMTG,SALES_ALL.STATUS FROM SALES_ALL INNER JOIN EMPLOYEES ON PK_EMPID=SPERSON WHERE CID=" & cid & " ORDER BY CAID, SDATE DESC"
        set rsSalesHistory=objConn.Execute(sqlSalesHistory)
        
        if not rsSalesHistory.eof and not rsSalesHistory.bof then
        %>
        <div class="contact-section">
            <div class="section-header">
                <h2>Sales History</h2>
            </div>
            <div class="section-content">
                <table class="history-table">
                    <thead>
                        <tr>
                            <th>Campaign</th>
                            <th>Sold To</th>
                            <th>Sold By</th>
                            <th>Sale Date</th>
                            <th>Amount</th>
                            <th>Paid</th>
                        </tr>
                    </thead>
                    <tbody>
                        <%
                        rsSalesHistory.movefirst
                        do until rsSalesHistory.eof
                        %>
                        <tr>
                            <td><%=rsSalesHistory.fields("caid")%></td>
                            <td><%=rsSalesHistory.fields("cfname") & " " & rsSalesHistory.fields("clname")%></td>
                            <td><%=rsSalesHistory.fields("efname") & " " & rsSalesHistory.fields("elname")%></td>
                            <td><%=rsSalesHistory.fields("sdate")%></td>
                            <td>$<%=FormatNumber(rsSalesHistory.fields("amtg"), 2)%></td>
                            <td>
                                <% If rsSalesHistory.fields("status") = "P" Then %>
                                    <span class="paid-badge yes">Yes</span>
                                <% Else %>
                                    <span class="paid-badge no">No</span>
                                <% End If %>
                            </td>
                        </tr>
                        <%
                            rsSalesHistory.movenext
                        loop
                        %>
                    </tbody>
                </table>
            </div>
        </div>
        <%
        end if
        %>
    </div>

    <!-- Mobile Menu Script -->
    <script>
        const mobileMenuToggle = document.getElementById('mobileMenuToggle');
        const megaMenu = document.querySelector('.mega-menu');
        const menuItems = document.querySelectorAll('.menu-item');

        mobileMenuToggle.addEventListener('click', function() {
            this.classList.toggle('active');
            megaMenu.classList.toggle('active');
        });

        // Mobile submenu toggle
        menuItems.forEach(item => {
            const hasSubmenu = item.classList.contains('has-mega-menu');
            if (hasSubmenu) {
                item.addEventListener('click', function(e) {
                    if (window.innerWidth <= 768) {
                        e.preventDefault();
                        this.classList.toggle('active');
                    }
                });
            }
        });
    </script>
</body>
</html>
