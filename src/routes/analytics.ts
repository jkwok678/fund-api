import { PrismaClient } from "@prisma/client";
import { Request, Response, Router } from "express";

const router = Router();

// GET /funds/:fund_id/analytics - Get analytics for a specific fund
export const getFundAnalytics = async (
    prisma: PrismaClient,
    req: Request,
    res: Response
) => {
    const { fund_id } = req.params;

    try {
        // Fetch fund data
        const fund = await prisma.fund.findUnique({
            where: { id: fund_id },
            include: {
                fund_status: true,
            },
        });

        if (!fund) {
            return res.status(404).json({ error: "Fund not found" });
        }

        // Fetch investments for this fund
        const investments = await prisma.investment.findMany({
            where: { fund_id },
        });

        // Fetch investor details for each investment
        const investorsData: Array<{
            investor_id: string;
            investor_name: string;
            investor_type: string;
            amount: number;
        }> = [];
        for (let i = 0; i < investments.length; i++) {
            const investment = investments[i];
            const investor = await prisma.investor.findUnique({
                where: { id: investment.investor_id },
                include: {
                    investor_type: true,
                },
            });
            if (investor) {
                investorsData.push({
                    investor_id: investor.id,
                    investor_name: investor.name,
                    investor_type: investor.investor_type.name,
                    amount: Number(investment.amount_usd),
                });
            }
        }

        // Calculate total raised
        let totalRaised = 0;
        for (let i = 0; i < investorsData.length; i++) {
            totalRaised = totalRaised + investorsData[i].amount;
        }

        // Calculate utilization percentage
        const targetSize = Number(fund.target_size_usd);
        const utilizationPct = (totalRaised / targetSize) * 100;

        // Calculate average investment
        const avgInvestment = totalRaised / investments.length;

        // Group by investor type
        const byType: Record<string, { count: number; total: number; percentage: number }> = {};
        investorsData.forEach(inv => {
            const type = inv.investor_type;
            if (!byType[type]) {
                byType[type] = { count: 0, total: 0, percentage: 0 };
            }
            byType[type].count++;
            byType[type].total += inv.amount;
        });

        // Calculate percentages for each type
        Object.keys(byType).forEach(type => {
            byType[type].percentage = (byType[type].total / totalRaised) * 100;
        });

        // Sort investors by amount and get top 5
        const sorted = investorsData.sort((a, b) => b.amount - a.amount);
        const topInvestors = sorted.slice(0, 5).map((inv, index) => ({
            investor_id: inv.investor_id,
            investor_name: inv.investor_name,
            total_invested: inv.amount,
            percentage: (inv.amount / totalRaised) * 100,
            rank: index + 1,
        }));

        // Calculate management fee (2% of total raised)
        const totalManagementFee = totalRaised * 0.02;

        // Allocate fees to investors
        const feeDistribution = allocateManagementFees(
            totalManagementFee,
            investorsData.map(inv => ({
                investor_id: inv.investor_id,
                investor_name: inv.investor_name,
                amount: inv.amount,
            }))
        );

        // Format response
        const response = {
            fund_id: fund.id,
            total_raised: totalRaised,
            target_size: targetSize,
            utilization_pct: utilizationPct,
            investor_count: investorsData.length,
            average_investment: avgInvestment,
            top_investors: topInvestors,
            by_investor_type: byType,
            fee_distribution: {
                total_management_fee: totalManagementFee,
                by_investor: feeDistribution,
            },
        };

        res.json(response);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch analytics" });
    }
};

export function createAnalyticsRouter(prisma: PrismaClient) {
    router.get("/:fund_id/analytics", (req, res) =>
        getFundAnalytics(prisma, req, res)
    );

    return router;
}

/**
 * Allocate management fee proportionally across investors
 * TODO: IMPLEMENT THIS FUNCTION LATER
 */
function allocateManagementFees(
    totalFeeAmount: number,
    investments: Array<{ investor_id: string; investor_name: string; amount: number }>
): Array<{ investor_id: string; investor_name: string; fee: number; percentage: number }> {
    return [];
}