import io
import csv
from typing import Dict, Any, Optional
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.graphics.shapes import Drawing, Rect, String, Line

def generate_csv_report(summary: Dict[str, Any], stats: Dict[str, Any]) -> str:
    """Generate a clean CSV report representing the experiment details and outputs."""
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Title
    writer.writerow(["ExperimentIQ - A/B Test Analytical Report"])
    writer.writerow([])
    
    # Summary Metrics
    writer.writerow(["SUMMARY METRICS"])
    writer.writerow(["Metric", "Version A (Control)", "Version B (Variant)", "Uplift (%)"])
    
    va = summary.get("version_a", {})
    vb = summary.get("version_b", {})
    
    writer.writerow([
        "Visitors", 
        va.get("visitors", 0), 
        vb.get("visitors", 0), 
        ""
    ])
    writer.writerow([
        "Conversions", 
        va.get("conversions", 0), 
        vb.get("conversions", 0), 
        ""
    ])
    writer.writerow([
        "Conversion Rate (%)", 
        f"{va.get('conversion_rate', 0):.3f}%", 
        f"{vb.get('conversion_rate', 0):.3f}%", 
        f"{summary.get('conversion_uplift', 0):.2f}%"
    ])
    writer.writerow([
        "Total Revenue", 
        f"${va.get('total_revenue', 0):.2f}", 
        f"${vb.get('total_revenue', 0):.2f}", 
        ""
    ])
    writer.writerow([
        "Average Revenue Per User", 
        f"${va.get('avg_revenue_per_user', 0):.4f}", 
        f"${vb.get('avg_revenue_per_user', 0):.4f}", 
        f"{summary.get('revenue_uplift', 0):.2f}%"
    ])
    
    writer.writerow([])
    
    # Statistical Outputs
    writer.writerow(["STATISTICAL HYPOTHESIS TESTING"])
    writer.writerow(["Parameter", "Value"])
    writer.writerow(["Null Hypothesis", stats.get("null_hypothesis", "")])
    writer.writerow(["Alternative Hypothesis", stats.get("alternative_hypothesis", "")])
    writer.writerow(["Z-Score", f"{stats.get('z_score', 0):.4f}"])
    writer.writerow(["P-Value", f"{stats.get('p_value', 0):.6f}"])
    writer.writerow(["Confidence Level", f"{stats.get('confidence_level', 95.0)}%"])
    writer.writerow(["Alpha (Threshold)", f"{stats.get('alpha', 0.05):.2f}"])
    writer.writerow(["Statistical Significance", stats.get("status_text", "")])
    writer.writerow(["Is Significant?", "Yes" if stats.get("is_significant", False) else "No"])
    
    return output.getvalue()

def create_comparison_chart(cr_a: float, cr_b: float, label_a: str, label_b: str) -> Drawing:
    """Create a clean vector bar chart comparing conversion rates."""
    # 520 wide, 140 high
    d = Drawing(520, 140)
    # Background slate card with rounded borders
    d.add(Rect(0, 0, 520, 140, fillColor=colors.HexColor("#F8FAFC"), strokeColor=colors.HexColor("#E2E8F0"), strokeWidth=1, rx=8, ry=8))
    
    # Chart Title
    d.add(String(20, 115, "Conversion Rate Performance (%)", fontName="Helvetica-Bold", fontSize=11, fillColor=colors.HexColor("#0F172A")))
    
    # Max value mapping
    max_val = max(cr_a, cr_b, 1.0)
    scale = 65.0 / max_val
    
    # Horizontal grid lines
    for y_val in [25, 50, 75, 100]:
        grid_y = 20 + (y_val / 100.0) * 65
        d.add(Line(50, grid_y, 470, grid_y, strokeColor=colors.HexColor("#F1F5F9"), strokeWidth=1))
        
    # Baseline
    d.add(Line(50, 20, 470, 20, strokeColor=colors.HexColor("#CBD5E1"), strokeWidth=1))
    
    # Bar A
    bar_a_h = cr_a * scale
    d.add(Rect(120, 20, 70, bar_a_h, fillColor=colors.HexColor("#94A3B8"), strokeColor=None))
    d.add(String(120 + 35, 7, label_a, fontName="Helvetica-Bold", fontSize=9, fillColor=colors.HexColor("#64748B"), textAnchor="middle"))
    d.add(String(120 + 35, 20 + bar_a_h + 6, f"{cr_a:.3f}%", fontName="Helvetica-Bold", fontSize=10, fillColor=colors.HexColor("#1E293B"), textAnchor="middle"))
    
    # Bar B
    bar_b_h = cr_b * scale
    d.add(Rect(330, 20, 70, bar_b_h, fillColor=colors.HexColor("#6366F1"), strokeColor=None))
    d.add(String(330 + 35, 7, label_b, fontName="Helvetica-Bold", fontSize=9, fillColor=colors.HexColor("#64748B"), textAnchor="middle"))
    d.add(String(330 + 35, 20 + bar_b_h + 6, f"{cr_b:.3f}%", fontName="Helvetica-Bold", fontSize=10, fillColor=colors.HexColor("#6366F1"), textAnchor="middle"))
    
    return d

def generate_pdf_report(
    experiment_name: str,
    summary: Dict[str, Any],
    stats: Dict[str, Any],
    insights: Dict[str, Any],
    experiment_description: str = "No description provided.",
    version_a_name: str = "Control",
    version_b_name: str = "Variant",
    status: str = "Running",
    created_at_str: str = ""
) -> bytes:
    """Generate a premium-style corporate PDF decision report using ReportLab."""
    buffer = io.BytesIO()
    
    # Page template setup
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=40
    )
    
    styles = getSampleStyleSheet()
    
    # Color palette
    primary_color = colors.HexColor("#6366F1")  # Brand Indigo
    dark_slate = colors.HexColor("#0F172A")     # Slate 900
    slate_border = colors.HexColor("#E2E8F0")   # Light gray border
    text_color = colors.HexColor("#334155")     # Body Text Slate 700
    
    # Typography Styles
    brand_tag_style = ParagraphStyle(
        'BrandTag',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=10,
        textColor=primary_color,
        spaceAfter=4,
        textTransform='uppercase'
    )
    
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=22,
        leading=26,
        textColor=dark_slate,
        spaceAfter=4
    )
    
    subtitle_style = ParagraphStyle(
        'DocSub',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=12,
        textColor=colors.HexColor("#64748B"),
        spaceAfter=15
    )
    
    section_title_style = ParagraphStyle(
        'SecTitle',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=16,
        textColor=dark_slate,
        spaceBefore=12,
        spaceAfter=8,
        keepWithNext=True
    )
    
    body_style = ParagraphStyle(
        'BodyDark',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=14,
        textColor=text_color,
        spaceAfter=8
    )
    
    table_text = ParagraphStyle(
        'TableText',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=12,
        textColor=text_color
    )
    
    table_header_text = ParagraphStyle(
        'TableHeaderText',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=colors.white
    )

    story = []
    
    # ------------------ PAGE 1: EXECUTIVE SUMMARY & METRICS ------------------
    story.append(Paragraph("ExperimentIQ Decision Intelligence Engine", brand_tag_style))
    story.append(Paragraph("A/B Testing Executive Report", title_style))
    story.append(Paragraph(f"Experiment Profile: {experiment_name}", subtitle_style))
    story.append(Spacer(1, 5))
    
    # Metadata Card Grid
    meta_table_data = [
        [
            Paragraph(f"<b>Experiment Name:</b> {experiment_name}", table_text),
            Paragraph(f"<b>Status:</b> {status}", table_text)
        ],
        [
            Paragraph(f"<b>Description:</b> {experiment_description}", table_text),
            Paragraph(f"<b>Date Created:</b> {created_at_str}", table_text)
        ],
        [
            Paragraph(f"<b>Baseline Group:</b> {version_a_name} (A)", table_text),
            Paragraph(f"<b>Target Group:</b> {version_b_name} (B)", table_text)
        ]
    ]
    meta_table = Table(meta_table_data, colWidths=[260, 260])
    meta_table.setStyle(TableStyle([
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOX', (0,0), (-1,-1), 1, slate_border),
        ('LINEBELOW', (0,0), (-1,-2), 0.5, slate_border),
        ('LINEAFTER', (0,0), (-2,-1), 0.5, slate_border),
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#F8FAFC")),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 10))
    
    # Business Decision Banner Callout
    story.append(Paragraph("1. Executive Summary & Business Decision", section_title_style))
    
    is_sig = stats.get("is_significant", False)
    cr_uplift = summary.get("conversion_uplift", 0)
    
    # Render premium colored card based on decision outcome
    if is_sig and cr_uplift > 0:
        decision_bg = colors.HexColor("#ECFDF5")        # Emerald 50
        decision_border = colors.HexColor("#10B981")    # Emerald 500
        decision_title_color = colors.HexColor("#047857") # Emerald 700
        decision_stamp = "SUCCESS: DEPLOY VARIANT (VERSION B)"
        decision_desc = f"The statistical engine confirms that this A/B test has reached significance (p-value = {stats.get('p_value', 0.0):.4g} < {stats.get('alpha', 0.05)}). Variant B demonstrates a positive conversion uplift of <b>{cr_uplift:+.2f}%</b> with <b>{stats.get('confidence_level', 95.0)}%</b> confidence. The recommendation is to proceed with deploying Variant B to all users."
    elif is_sig and cr_uplift <= 0:
        decision_bg = colors.HexColor("#FEF2F2")        # Red 50
        decision_border = colors.HexColor("#EF4444")    # Red 500
        decision_title_color = colors.HexColor("#B91C1C") # Red 700
        decision_stamp = "RETAIN CONTROL: ABORT VARIANT ROLLOUT"
        decision_desc = f"The A/B test has reached statistical significance (p-value = {stats.get('p_value', 0.0):.4g} < {stats.get('alpha', 0.05)}), but Variant B shows a negative conversion performance of <b>{cr_uplift:+.2f}%</b>. We recommend retaining Control A and rejecting the Variant B layout modifications."
    else:
        decision_bg = colors.HexColor("#EFF6FF")        # Blue 50
        decision_border = colors.HexColor("#3B82F6")    # Blue 500
        decision_title_color = colors.HexColor("#1D4ED8") # Blue 700
        decision_stamp = "INCONCLUSIVE: CONTINUE RUNNING EXPERIMENT"
        decision_desc = f"The statistical evaluation is inconclusive. Results have not reached significance (p-value = {stats.get('p_value', 0.0):.4g} >= {stats.get('alpha', 0.05)}). The conversion difference is not statistically verifiable. It is recommended to keep running the test to gather more data before implementing any changes."

    decision_card_style = ParagraphStyle(
        'DecisionCard',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=14,
        textColor=colors.HexColor("#1E293B")
    )
    
    decision_stamp_style = ParagraphStyle(
        'DecisionStamp',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=14,
        textColor=decision_title_color,
        spaceAfter=4
    )

    decision_content = [
        Paragraph(decision_stamp, decision_stamp_style),
        Paragraph(decision_desc, decision_card_style)
    ]
    
    decision_table = Table([[decision_content]], colWidths=[520])
    decision_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), decision_bg),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('LEFTPADDING', (0,0), (-1,-1), 14),
        ('RIGHTPADDING', (0,0), (-1,-1), 14),
        ('BOX', (0,0), (-1,-1), 1.5, decision_border),
    ]))
    story.append(decision_table)
    story.append(Spacer(1, 10))
    
    # Summary Metrics Table
    story.append(Paragraph("2. Performance Analytics Summary Table", section_title_style))
    
    va = summary.get("version_a", {})
    vb = summary.get("version_b", {})
    cr_a = va.get("conversion_rate", 0)
    cr_b = vb.get("conversion_rate", 0)
    cr_uplift = summary.get("conversion_uplift", 0)
    rev_uplift = summary.get("revenue_uplift", 0)
    
    metrics_data = [
        [Paragraph("Metric Description", table_header_text), 
         Paragraph(f"Version A ({version_a_name})", table_header_text), 
         Paragraph(f"Version B ({version_b_name})", table_header_text), 
         Paragraph("Delta / Uplift", table_header_text)],
        
        [Paragraph("Total Sample Size (Visitors)", table_text), 
         Paragraph(f"{va.get('visitors', 0):,}", table_text), 
         Paragraph(f"{vb.get('visitors', 0):,}", table_text), 
         Paragraph("-", table_text)],
        
        [Paragraph("Conversions (Successes)", table_text), 
         Paragraph(f"{va.get('conversions', 0):,}", table_text), 
         Paragraph(f"{vb.get('conversions', 0):,}", table_text), 
         Paragraph("-", table_text)],
        
        [Paragraph("Conversion Rate (%)", table_text), 
         Paragraph(f"{cr_a:.3f}%", table_text), 
         Paragraph(f"{cr_b:.3f}%", table_text), 
         Paragraph(f"<b>{cr_uplift:+.2f}%</b> Lift", table_text)],
        
        [Paragraph("Total Accounted Revenue", table_text), 
         Paragraph(f"${va.get('total_revenue', 0):,.2f}", table_text), 
         Paragraph(f"${vb.get('total_revenue', 0):,.2f}", table_text), 
         Paragraph("-", table_text)],
        
        [Paragraph("Average Revenue per User (ARPU)", table_text), 
         Paragraph(f"${va.get('avg_revenue_per_user', 0):.4f}", table_text), 
         Paragraph(f"${vb.get('avg_revenue_per_user', 0):.4f}", table_text), 
         Paragraph(f"<b>{rev_uplift:+.2f}%</b> Lift", table_text)],
    ]
    
    metrics_table = Table(metrics_data, colWidths=[160, 110, 110, 140])
    metrics_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), primary_color),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('GRID', (0,0), (-1,-1), 0.5, slate_border),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#F8FAFC")]),
    ]))
    story.append(metrics_table)
    
    # Force clean layout split
    story.append(PageBreak())
    
    # ------------------ PAGE 2: GRAPH, STATS & DETAILS ------------------
    story.append(Paragraph("ExperimentIQ Decision Intelligence Engine", brand_tag_style))
    story.append(Paragraph("3. Graphic Performance Visualization", section_title_style))
    
    # Add custom vector chart
    chart_flowable = create_comparison_chart(cr_a, cr_b, version_a_name, version_b_name)
    story.append(chart_flowable)
    story.append(Spacer(1, 10))
    
    # Statistical evaluation details
    story.append(Paragraph("4. Detailed Statistical Inference", section_title_style))
    
    sig_status = stats.get("status_text", "Not Statistically Significant")
    sig_color = colors.HexColor("#10B981") if is_sig else colors.HexColor("#EF4444")
    
    sig_text_style = ParagraphStyle(
        'SigColorVal',
        parent=table_text,
        fontName='Helvetica-Bold',
        textColor=sig_color
    )
    
    stats_data = [
        [Paragraph("Statistical Metric", table_header_text), 
         Paragraph("Measured Analytical Value", table_header_text)],
        
        [Paragraph("Null Hypothesis (H0)", table_text), 
         Paragraph(stats.get("null_hypothesis", ""), table_text)],
        
        [Paragraph("Alternative Hypothesis (H1)", table_text), 
         Paragraph(stats.get("alternative_hypothesis", ""), table_text)],
        
        [Paragraph("Target Confidence Level Specified", table_text), 
         Paragraph(f"{stats.get('confidence_level', 95.0)}%", table_text)],
        
        [Paragraph("Standardized Z-Score Calculated", table_text), 
         Paragraph(f"{stats.get('z_score', 0.0):.4f}", table_text)],
        
        [Paragraph("P-Value (Probability Metric)", table_text), 
         Paragraph(f"{stats.get('p_value', 1.0):.6f}", table_text)],
        
        [Paragraph("Outcome Statistical Classification", table_text), 
         Paragraph(sig_status, sig_text_style)],
    ]
    
    stats_table = Table(stats_data, colWidths=[180, 340])
    stats_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), dark_slate),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('GRID', (0,0), (-1,-1), 0.5, slate_border),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, colors.HexColor("#F8FAFC")]),
    ]))
    story.append(stats_table)
    story.append(Spacer(1, 10))
    
    # Insights panel
    story.append(Paragraph("5. Rule-Based Segment & Cohort Insights", section_title_style))
    
    for insight in insights.get("insights", []):
        if hasattr(insight, "title"):
            title = getattr(insight, "title", "")
            msg = getattr(insight, "message", "")
        elif isinstance(insight, dict):
            title = insight.get("title", "")
            msg = insight.get("message", "")
        else:
            title = str(insight)
            msg = ""
            
        bullet_text = f"<b>• {title}:</b> {msg}"
        story.append(Paragraph(bullet_text, body_style))
        story.append(Spacer(1, 2))
        
    # Footer disclaimer
    story.append(Spacer(1, 15))
    disclaimer = "<i>Disclaimer: This report was automatically compiled by the ExperimentIQ Platform based on statistical analytical engines. Calculations represent Z-Proportion and Welch's T-Test models assuming random sample distributions.</i>"
    story.append(Paragraph(disclaimer, ParagraphStyle('Disc', parent=styles['Normal'], fontSize=7.5, leading=9, textColor=colors.HexColor("#94A3B8"))))
    
    doc.build(story)
    pdf_bytes = buffer.getvalue()
    buffer.close()
    
    return pdf_bytes
